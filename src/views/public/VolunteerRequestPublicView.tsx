import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import PhoneInput from '@/components/ui/PhoneInput';
import Select from '@/components/ui/Select';
import { APP_ROUTES } from '@/config/routes';
import { DATE_FORMAT_ISO } from '@/libs/common-types/constants';
import {
  ICheckVolunteerUserResponse,
  ServiceAreaGroupStateEnum,
  VolunteerRole,
} from '@/libs/models';
import { ApiCustomError } from '@/libs/state/redux/api/baseApi';
import {
  useCreateVolunteerApplicationMutation,
  useGetPublicVolunteerCatalogQuery,
  useLazyCheckVolunteerUserQuery,
  useResolveChurchTenantQuery,
} from '@/libs/state/redux/api/churchApi';
import { validatePhoneNumber } from '@/libs/utils/phone';
import {
  getActiveTenantChurchId,
  resolveTenantHostContext,
} from '@/libs/utils/tenant';
import { skipToken } from '@reduxjs/toolkit/query';
import dayjs from 'dayjs';
import {
  AlertCircle,
  CheckCircle2,
  LogIn,
  MapPin,
  Search,
  Shield,
  Sparkles,
  User,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Extracts a human-readable error message from an RTK Query error object.
 *
 * @param {unknown} err - Error returned by an RTK Query `.unwrap()` call.
 * @param {string} fallback - Default message when no specific error detail is available.
 * @returns {string} Extracted user-facing error message.
 */
const extractRtkErrorMessage = (err: unknown, fallback: string): string => {
  if (typeof err === 'string') return err;
  const apiErr = err as ApiCustomError | undefined;
  const firstValidationError = apiErr?.problemDetails?.errors?.[0]?.message;
  if (typeof firstValidationError === 'string' && firstValidationError)
    return firstValidationError;
  if (typeof apiErr?.detail === 'string' && apiErr.detail) return apiErr.detail;
  if (typeof apiErr?.message === 'string' && apiErr.message)
    return apiErr.message;

  const data = apiErr?.data as
    { message?: string | string[] | { message?: string } } | undefined;
  if (typeof data?.message === 'string' && data.message) return data.message;
  if (Array.isArray(data?.message) && data.message.length > 0)
    return data.message.join(', ');
  if (
    data?.message &&
    typeof data.message === 'object' &&
    !Array.isArray(data.message) &&
    typeof data.message.message === 'string'
  )
    return data.message.message;

  return fallback;
};

const ID_TYPES = [
  { value: 'CC', label: 'Cédula de Ciudadanía (CC)' },
  { value: 'TI', label: 'Tarjeta de Identidad (TI)' },
  { value: 'CE', label: 'Cédula de Extranjería (CE)' },
  { value: 'PS', label: 'Pasaporte (PS)' },
  { value: 'RC', label: 'Registro Civil (RC)' },
];

const GENDER_OPTIONS = [
  { value: 'M', label: 'Masculino' },
  { value: 'F', label: 'Femenino' },
];

const ROLE_OPTIONS = [
  { value: VolunteerRole.VOLUNTEER, label: 'Servidor' },
  { value: VolunteerRole.SUPERVISOR, label: 'Supervisor' },
  { value: VolunteerRole.GROUP_COORDINATOR, label: 'Coordinador de Grupo' },
];

/**
 * Public volunteer registration view accessed via QR code or direct link.
 * Allows attendees to submit their application without logging in.
 *
 * @returns {JSX.Element} Public application form or success confirmation.
 */
const VolunteerRequestPublicView: React.FC = () => {
  const { t } = useTranslation(['auth', 'common']);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const hostContext = useMemo(() => resolveTenantHostContext(), []);
  const { data: resolvedTenantChurch, isLoading: isResolvingTenant } =
    useResolveChurchTenantQuery(
      {
        slug: hostContext.tenantSlug || undefined,
        host: hostContext.hostname || undefined,
        churchId: import.meta.env.VITE_CHURCH_ID || undefined,
      },
      { skip: hostContext.isSuperAdminHost },
    );
  const activeChurchId = resolvedTenantChurch?.id || getActiveTenantChurchId();
  const shouldSkipCatalog = Boolean(
    hostContext.tenantSlug && !activeChurchId && isResolvingTenant,
  );
  const { data: catalog, isLoading: loadingCatalog } =
    useGetPublicVolunteerCatalogQuery(
      shouldSkipCatalog
        ? skipToken
        : activeChurchId
          ? { churchId: activeChurchId }
          : undefined,
    );
  const [triggerCheckUser, { isFetching: checkingUser }] =
    useLazyCheckVolunteerUserQuery();
  const [createVolunteerApplication, { isLoading: submitting }] =
    useCreateVolunteerApplicationMutation();

  const maxBirthday = useMemo(() => dayjs().format(DATE_FORMAT_ISO), []);

  const [churchCampusId, setChurchCampusId] = useState(
    searchParams.get('campusId') || '',
  );
  const [ministryAreaId, setMinistryAreaId] = useState(
    searchParams.get('areaId') || '',
  );
  const [ministryGroupConfigId, setMinistryGroupConfigId] = useState(
    searchParams.get('groupId') || '',
  );
  const [requestedRole, setRequestedRole] = useState<VolunteerRole | ''>(
    (searchParams.get('role') as VolunteerRole) || '',
  );

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [nationalIdType, setNationalIdType] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [birthday, setBirthday] = useState('');
  const [gender, setGender] = useState('');
  const [dialCodePhone, setDialCodePhone] = useState('+57');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  // Lookup state for existing user
  const [hasCheckedUser, setHasCheckedUser] = useState(false);
  const [existingUser, setExistingUser] =
    useState<ICheckVolunteerUserResponse | null>(null);

  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const missingBirthday = existingUser?.hasBirthday === false;
  const missingPhone = existingUser?.hasPhone === false;
  const missingEmail = existingUser?.hasEmail === false;
  const hasMissingExistingUserFields = Boolean(
    existingUser?.exists && (missingBirthday || missingPhone || missingEmail),
  );

  const clearError = (field: string) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const ministryName = useMemo(() => {
    const target =
      catalog?.ministryAreas?.find((a) => a.ministry?.name)?.ministry ||
      catalog?.ministryGroupConfigs?.find((g) => g.ministry?.name)?.ministry;
    return target?.name || 'el ministerio';
  }, [catalog]);

  // 1. Filtrar grupos que pertenecen a la sede seleccionada
  const filteredGroups = useMemo(() => {
    if (!churchCampusId || !catalog?.ministryGroupConfigs) return [];

    const sagGroupIds = new Set(
      (catalog.serviceAreaGroups || [])
        .filter(
          (sag) =>
            sag.churchCampusId === churchCampusId &&
            sag.state === ServiceAreaGroupStateEnum.ACTIVE,
        )
        .map((sag) => sag.ministryGroupConfigId),
    );

    return catalog.ministryGroupConfigs.filter((g) => {
      const campusId = g.churchCampusId || g.ministry?.churchCampusId;
      return campusId === churchCampusId || sagGroupIds.has(g.id);
    });
  }, [catalog, churchCampusId]);

  // 2. Filtrar áreas que pertenecen a la sede y opcionalmente al grupo seleccionado
  const filteredAreas = useMemo(() => {
    if (!churchCampusId || !catalog?.ministryAreas) return [];

    // Si hay un grupo seleccionado, priorizar áreas asociadas via ServiceAreaGroup
    if (ministryGroupConfigId) {
      const sagForGroup = (catalog.serviceAreaGroups || []).filter(
        (sag) =>
          sag.churchCampusId === churchCampusId &&
          sag.ministryGroupConfigId === ministryGroupConfigId &&
          sag.state === ServiceAreaGroupStateEnum.ACTIVE,
      );

      if (sagForGroup && sagForGroup.length > 0) {
        const allowedAreaIds = new Set(
          sagForGroup.map((sag) => sag.ministryAreaId),
        );
        return catalog.ministryAreas.filter((a) => allowedAreaIds.has(a.id));
      }
    }

    // Fallback: todas las áreas activas de la sede
    return catalog.ministryAreas.filter((a) => {
      const campusId = a.churchCampusId || a.ministry?.churchCampusId;
      return campusId === churchCampusId;
    });
  }, [catalog, churchCampusId, ministryGroupConfigId]);

  /**
   * Handles campus selection change and resets dependent fields.
   *
   * @param {string} newCampusId - The selected church campus ID.
   * @returns {void}
   */
  /**
   * Handles campus selection change and resets dependent fields.
   *
   * @param {string} newCampusId - The selected church campus ID.
   * @returns {void}
   */
  const handleCampusChange = (newCampusId: string) => {
    setChurchCampusId(newCampusId);
    setMinistryGroupConfigId('');
    setRequestedRole('');
    setMinistryAreaId('');
    clearError('churchCampusId');
    clearError('ministryGroupConfigId');
    clearError('requestedRole');
    clearError('ministryAreaId');
  };

  /**
   * Handles service group selection change and resets area if chosen.
   *
   * @param {string} newGroupId - The selected ministry group config ID.
   * @returns {void}
   */
  const handleGroupChange = (newGroupId: string) => {
    setMinistryGroupConfigId(newGroupId);
    setMinistryAreaId('');
    clearError('ministryGroupConfigId');
    clearError('requestedRole');
    clearError('ministryAreaId');
  };

  /**
   * Handles volunteer role change, clearing area if group coordinator is chosen.
   *
   * @param {VolunteerRole | ''} newRole - The selected volunteer role.
   * @returns {void}
   */
  const handleRoleChange = (newRole: VolunteerRole | '') => {
    setRequestedRole(newRole);
    if (newRole === VolunteerRole.GROUP_COORDINATOR) setMinistryAreaId('');
    clearError('requestedRole');
    clearError('ministryAreaId');
  };

  const handleDocumentChange = (newDoc: string) => {
    setNationalId(newDoc);
    clearError('nationalId');
    if (hasCheckedUser) {
      setHasCheckedUser(false);
      setExistingUser(null);
    }
  };

  const handleDocumentTypeChange = (newType: string) => {
    setNationalIdType(newType);
    clearError('nationalIdType');
    if (hasCheckedUser) {
      setHasCheckedUser(false);
      setExistingUser(null);
    }
  };

  const handleCheckUser = async () => {
    const errors: Record<string, string> = {};
    if (!nationalIdType)
      errors.nationalIdType = t('auth:volunteer_request.toast_select_id_type');
    if (!nationalId.trim())
      errors.nationalId = t('auth:volunteer_request.toast_enter_id');

    if (Object.keys(errors).length > 0) {
      setFieldErrors((prev) => ({ ...prev, ...errors }));
      const firstError = errors.nationalIdType || errors.nationalId;
      toast.error(firstError);
      return;
    }

    try {
      const result = await triggerCheckUser({
        nationalId: nationalId.trim(),
        nationalIdType,
      }).unwrap();

      setBirthday('');
      setPhone('');
      setEmail('');
      setDialCodePhone('+57');
      clearError('birthday');
      clearError('phone');
      clearError('email');
      setHasCheckedUser(true);
      if (result.exists && result.userId) {
        setExistingUser(result);
        toast.success(t('auth:volunteer_request.toast_server_found'));
      } else {
        setExistingUser(null);
        toast.info(t('auth:volunteer_request.toast_no_prev_record'));
      }
    } catch (err: unknown) {
      setHasCheckedUser(false);
      setExistingUser(null);
      toast.error(
        extractRtkErrorMessage(
          err,
          t('auth:volunteer_request.toast_check_error'),
        ),
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errors: Record<string, string> = {};

    if (!nationalIdType)
      errors.nationalIdType = t('auth:volunteer_request.toast_select_id_type');
    if (!nationalId.trim())
      errors.nationalId = t('auth:volunteer_request.toast_enter_id');
    if (!hasCheckedUser) {
      toast.error(t('auth:volunteer_request.toast_check_doc_first'));
      setFieldErrors((prev) => ({ ...prev, ...errors }));
      return;
    }
    if (!churchCampusId)
      errors.churchCampusId = t('auth:volunteer_request.toast_select_campus');
    if (!ministryGroupConfigId)
      errors.ministryGroupConfigId = t(
        'auth:volunteer_request.toast_select_group',
      );
    if (!requestedRole)
      errors.requestedRole = t('auth:volunteer_request.toast_select_role');
    if (
      requestedRole &&
      requestedRole !== VolunteerRole.GROUP_COORDINATOR &&
      !ministryAreaId
    ) {
      errors.ministryAreaId = t('auth:volunteer_request.toast_select_area');
    }

    const cleanPhone = phone.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (existingUser?.userId) {
      if (missingBirthday && !birthday)
        errors.birthday = t('auth:volunteer_request.toast_enter_birthday');
      if (missingPhone && cleanPhone) {
        const phoneVal = validatePhoneNumber(cleanPhone, dialCodePhone);
        if (!phoneVal.isValid)
          errors.phone =
            phoneVal.error || t('auth:volunteer_request.toast_valid_phone');
      }
      if (missingEmail && cleanEmail && !EMAIL_PATTERN.test(cleanEmail))
        errors.email = t('auth:volunteer_request.email_invalid');
    } else {
      if (!firstName.trim())
        errors.firstName = t('auth:volunteer_request.toast_enter_first_name');
      if (!lastName.trim()) {
        errors.lastName = t('auth:volunteer_request.toast_enter_last_name');
      } else {
        const lastNameParts = lastName.trim().split(/\s+/).filter(Boolean);
        if (lastNameParts.length < 2)
          errors.lastName = t(
            'auth:volunteer_request.toast_enter_both_last_names',
          );
      }
      if (!birthday)
        errors.birthday = t('auth:volunteer_request.toast_enter_birthday');
      if (!gender)
        errors.gender = t('auth:volunteer_request.toast_select_gender');
      if (cleanPhone) {
        const phoneVal = validatePhoneNumber(cleanPhone, dialCodePhone);
        if (!phoneVal.isValid)
          errors.phone =
            phoneVal.error || t('auth:volunteer_request.toast_valid_phone');
      }
      if (cleanEmail && !EMAIL_PATTERN.test(cleanEmail))
        errors.email = t('auth:volunteer_request.email_invalid');
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const firstError = Object.values(errors)[0];
      toast.error(firstError);
      return;
    }
    setFieldErrors({});

    try {
      const isGroupCoordinator =
        requestedRole === VolunteerRole.GROUP_COORDINATOR;
      const areaIdPayload = isGroupCoordinator
        ? undefined
        : ministryAreaId || undefined;

      if (existingUser?.userId) {
        await createVolunteerApplication({
          userId: existingUser.userId,
          churchCampusId,
          ministryAreaId: areaIdPayload,
          ministryGroupConfigId,
          requestedRole: requestedRole as VolunteerRole,
          ...(missingBirthday && birthday ? { birthday } : {}),
          ...(missingPhone && cleanPhone
            ? { dialCodePhone, phone: cleanPhone }
            : {}),
          ...(missingEmail && cleanEmail ? { email: cleanEmail } : {}),
        }).unwrap();
      } else {
        await createVolunteerApplication({
          churchCampusId,
          ministryAreaId: areaIdPayload,
          ministryGroupConfigId,
          requestedRole: requestedRole as VolunteerRole,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          nationalIdType,
          nationalId: nationalId.trim(),
          birthday,
          gender,
          dialCodePhone: cleanPhone ? dialCodePhone : undefined,
          phone: cleanPhone || undefined,
          email: cleanEmail || undefined,
        }).unwrap();
      }

      setSubmittedSuccess(true);
      toast.success(t('auth:volunteer_request.toast_submit_success'));
    } catch (err: unknown) {
      toast.error(
        extractRtkErrorMessage(
          err,
          t('auth:volunteer_request.toast_submit_error'),
        ),
      );
    }
  };

  const handleReset = () => {
    setChurchCampusId('');
    setMinistryAreaId('');
    setMinistryGroupConfigId('');
    setRequestedRole('');
    setFirstName('');
    setLastName('');
    setNationalIdType('');
    setNationalId('');
    setBirthday('');
    setGender('');
    setDialCodePhone('+57');
    setPhone('');
    setEmail('');
    setHasCheckedUser(false);
    setExistingUser(null);
    setFieldErrors({});
    setSubmittedSuccess(false);
  };

  if (submittedSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-surface to-surface flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-100 text-center space-y-6">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 size={40} className="stroke-[2.5]" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
              {t('auth:volunteer_request.submitted_title')}
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              {t('auth:volunteer_request.submitted_desc', {
                ministry: ministryName,
              })}
            </p>
          </div>

          {/* Recordatorio en confirmación sobre múltiples grupos */}
          <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-3 text-left flex items-start gap-2.5 text-xs text-amber-900">
            <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <span className="font-bold">
                {t('auth:volunteer_request.multi_group_title')}
              </span>{' '}
              {t('auth:volunteer_request.multi_group_desc')}
            </p>
          </div>

          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-left text-xs text-gray-600 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-gray-400 font-medium">
                {t('auth:volunteer_request.volunteer_label')}
              </span>
              <span className="font-semibold text-gray-800">
                {existingUser
                  ? `${existingUser.maskedFirstName} ${existingUser.maskedLastName}`
                  : `${firstName} ${lastName}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 font-medium">
                {t('auth:volunteer_request.document_label')}
              </span>
              <span className="font-semibold text-gray-800">
                {nationalIdType} {nationalId}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 font-medium">
                {t('auth:volunteer_request.campus_label')}
              </span>
              <span className="font-semibold text-gray-800">
                {catalog?.campuses?.find((c) => c.id === churchCampusId)
                  ?.name || 'Sede'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 font-medium">
                {t('auth:volunteer_request.group_label')}
              </span>
              <span className="font-semibold text-gray-800">
                {catalog?.ministryGroupConfigs?.find(
                  (g) => g.id === ministryGroupConfigId,
                )?.name || 'Grupo'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 font-medium">
                {t('auth:volunteer_request.role_label')}
              </span>
              <span className="font-semibold text-emerald-600">
                {ROLE_OPTIONS.find((r) => r.value === requestedRole)?.label ||
                  requestedRole}
              </span>
            </div>
            {requestedRole !== VolunteerRole.GROUP_COORDINATOR &&
              ministryAreaId && (
                <div className="flex justify-between">
                  <span className="text-gray-400 font-medium">
                    {t('auth:volunteer_request.area_label')}
                  </span>
                  <span className="font-semibold text-gray-800">
                    {
                      catalog?.ministryAreas?.find(
                        (a) => a.id === ministryAreaId,
                      )?.name
                    }
                  </span>
                </div>
              )}
          </div>

          <div className="space-y-2.5 pt-1">
            <Button
              onClick={handleReset}
              block
              className="rounded-2xl py-3 text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 cursor-pointer"
            >
              {t('auth:volunteer_request.register_another_button')}
            </Button>

            <Button
              type="button"
              variant="default"
              onClick={() => navigate(APP_ROUTES.auth.login)}
              block
              className="rounded-2xl py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-2 cursor-pointer border-gray-200"
            >
              <LogIn size={16} className="text-gray-500" />
              {t('auth:volunteer_request.login_button')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100/60 py-8 px-4 sm:px-6">
      <div className="max-w-xl mx-auto space-y-6">
        {/* Header Branding */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-white p-2 shadow-md border border-gray-100 mx-auto">
            <img
              src="/logo-iglekids.png"
              alt="Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
              <Sparkles size={13} />
              {t('auth:volunteer_request.badge')}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              {t('auth:volunteer_request.title')}
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto">
              {t('auth:volunteer_request.subtitle', { ministry: ministryName })}
            </p>
          </div>

          {/* Anotación sobre múltiples grupos */}
          <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-3 sm:p-3.5 max-w-md mx-auto text-left flex items-start gap-2.5 shadow-xs">
            <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-900 leading-relaxed font-medium">
              <span className="font-bold">
                {t('auth:volunteer_request.multi_group_warning_prefix')}
              </span>{' '}
              {t('auth:volunteer_request.multi_group_warning_text')}
            </p>
          </div>
        </div>

        {/* Main Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl p-5 sm:p-8 shadow-sm border border-gray-200/80 space-y-6"
        >
          {/* Section 1: Identificación (Primero que todo) */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
              <Shield size={18} className="text-emerald-600" />
              <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide">
                {t('auth:volunteer_request.section_id')}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-1">
                <Select
                  label={t('auth:volunteer_request.id_type')}
                  required
                  value={nationalIdType}
                  onChange={(e) => handleDocumentTypeChange(e.target.value)}
                  error={fieldErrors.nationalIdType}
                >
                  <option value="" className="text-gray-700 bg-white">
                    {t('auth:volunteer_request.id_type_select')}
                  </option>
                  {ID_TYPES.map((idType) => (
                    <option
                      key={idType.value}
                      value={idType.value}
                      className="text-gray-900 bg-white font-medium"
                    >
                      {idType.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Input
                  label={t('auth:volunteer_request.id_number')}
                  required
                  placeholder={t(
                    'auth:volunteer_request.id_number_placeholder',
                  )}
                  value={nationalId}
                  onChange={(e) => handleDocumentChange(e.target.value)}
                  error={fieldErrors.nationalId}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (!checkingUser) handleCheckUser();
                    }
                  }}
                />
              </div>
            </div>

            {/* Botón para verificar documento si aún no se ha consultado */}
            {!hasCheckedUser && (
              <Button
                type="button"
                onClick={handleCheckUser}
                loading={checkingUser}
                block
                className="rounded-2xl py-3 text-xs sm:text-sm font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Search size={15} />
                {t('auth:volunteer_request.check_my_data')}
              </Button>
            )}

            {/* Feedback: Usuario encontrado */}
            {hasCheckedUser && existingUser?.exists && (
              <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl p-4 flex items-start justify-between gap-3 shadow-xs">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 size={22} className="stroke-[2.5]" />
                  </div>
                  <div className="min-w-0">
                    <span className="inline-block text-[10px] font-bold text-emerald-700 uppercase tracking-wide bg-emerald-100/70 px-2 py-0.5 rounded-full">
                      {t('auth:volunteer_request.server_identified_badge')}
                    </span>
                    <h3 className="text-sm sm:text-base font-extrabold text-gray-900 mt-1 truncate">
                      {existingUser.maskedFirstName}{' '}
                      {existingUser.maskedLastName}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs text-gray-600 mt-0.5">
                      {existingUser.maskedPhone && (
                        <span>
                          <span className="text-gray-400">Tel:</span>{' '}
                          {existingUser.maskedPhone}
                        </span>
                      )}
                      {existingUser.maskedEmail && (
                        <span>
                          <span className="text-gray-400">Email:</span>{' '}
                          {existingUser.maskedEmail}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-emerald-700 font-medium mt-1">
                      {t('auth:volunteer_request.no_need_refill_hint')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHasCheckedUser(false);
                    setExistingUser(null);
                  }}
                  className="text-xs text-emerald-700 hover:text-emerald-900 underline font-medium cursor-pointer shrink-0"
                >
                  {t('auth:volunteer_request.change_doc')}
                </button>
              </div>
            )}

            {/* Feedback: Usuario encontrado con datos faltantes */}
            {hasCheckedUser && hasMissingExistingUserFields && (
              <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-start gap-2.5 text-xs text-amber-900">
                  <AlertCircle
                    size={17}
                    className="text-amber-600 shrink-0 mt-0.5"
                  />
                  <div>
                    <span className="font-bold">
                      {t('auth:volunteer_request.missing_data_title')}
                    </span>
                    <p className="mt-0.5 text-amber-800">
                      {t('auth:volunteer_request.missing_data_desc')}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {missingBirthday && (
                    <Input
                      label={t('auth:volunteer_request.birthday')}
                      type="date"
                      max={maxBirthday}
                      required
                      value={birthday}
                      onChange={(e) => {
                        setBirthday(e.target.value);
                        clearError('birthday');
                      }}
                      error={fieldErrors.birthday}
                    />
                  )}
                  {missingPhone && (
                    <PhoneInput
                      label={t('auth:volunteer_request.phone')}
                      dialCode={dialCodePhone}
                      phone={phone}
                      onDialCodeChange={setDialCodePhone}
                      onPhoneChange={(val) => {
                        setPhone(val);
                        clearError('phone');
                      }}
                      error={fieldErrors.phone}
                    />
                  )}
                  {missingEmail && (
                    <Input
                      label={t('auth:volunteer_request.email')}
                      type="email"
                      placeholder={t(
                        'auth:volunteer_request.email_placeholder',
                      )}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearError('email');
                      }}
                      error={fieldErrors.email}
                    />
                  )}
                </div>
              </div>
            )}

            {/* Feedback: Usuario nuevo */}
            {hasCheckedUser && !existingUser?.exists && (
              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-sky-900">
                <AlertCircle
                  size={17}
                  className="text-sky-600 shrink-0 mt-0.5"
                />
                <div>
                  <span className="font-bold">
                    {t('auth:volunteer_request.no_prev_record_title')}
                  </span>
                  <p className="mt-0.5 text-sky-800">
                    {t('auth:volunteer_request.no_prev_record_desc')}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Datos Personales (Solo para nuevos registros) */}
          {hasCheckedUser && !existingUser?.exists && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                <User size={18} className="text-emerald-600" />
                <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide">
                  {t('auth:volunteer_request.section_personal')}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label={t('auth:volunteer_request.first_name')}
                  required
                  placeholder={t(
                    'auth:volunteer_request.first_name_placeholder',
                  )}
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    clearError('firstName');
                  }}
                  error={fieldErrors.firstName}
                />
                <Input
                  label={t('auth:volunteer_request.last_name')}
                  required
                  placeholder={t(
                    'auth:volunteer_request.last_name_placeholder',
                  )}
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value);
                    clearError('lastName');
                  }}
                  error={fieldErrors.lastName}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label={t('auth:volunteer_request.birthday')}
                  type="date"
                  max={maxBirthday}
                  required
                  value={birthday}
                  onChange={(e) => {
                    setBirthday(e.target.value);
                    clearError('birthday');
                  }}
                  error={fieldErrors.birthday}
                />
                <Select
                  label={t('auth:volunteer_request.gender')}
                  required
                  value={gender}
                  onChange={(e) => {
                    setGender(e.target.value);
                    clearError('gender');
                  }}
                  error={fieldErrors.gender}
                >
                  <option value="" className="text-gray-700 bg-white">
                    {t('auth:volunteer_request.gender_placeholder')}
                  </option>
                  {GENDER_OPTIONS.map((g) => (
                    <option
                      key={g.value}
                      value={g.value}
                      className="text-gray-900 bg-white font-medium"
                    >
                      {g.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <PhoneInput
                  label={t('auth:volunteer_request.phone')}
                  dialCode={dialCodePhone}
                  phone={phone}
                  onDialCodeChange={setDialCodePhone}
                  onPhoneChange={(val) => {
                    setPhone(val);
                    clearError('phone');
                  }}
                  error={fieldErrors.phone}
                />
                <Input
                  label={t('auth:volunteer_request.email')}
                  type="email"
                  placeholder={t('auth:volunteer_request.email_placeholder')}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearError('email');
                  }}
                  error={fieldErrors.email}
                />
              </div>
            </div>
          )}

          {/* Section: Dónde sirves actualmente y Botón de envío (Solo visible tras consultar documento) */}
          {hasCheckedUser && (
            <>
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                  <MapPin size={18} className="text-emerald-600" />
                  <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide">
                    {!existingUser?.exists
                      ? t('auth:volunteer_request.section_placement_new')
                      : t('auth:volunteer_request.section_placement_existing')}
                  </h2>
                </div>

                <div className="space-y-3">
                  <Select
                    label={t('auth:volunteer_request.campus')}
                    required
                    value={churchCampusId}
                    onChange={(e) => handleCampusChange(e.target.value)}
                    disabled={loadingCatalog}
                    error={fieldErrors.churchCampusId}
                  >
                    <option value="" className="text-gray-700 bg-white">
                      {t('auth:volunteer_request.campus_placeholder')}
                    </option>
                    {catalog?.campuses?.map((c) => (
                      <option
                        key={c.id}
                        value={c.id}
                        className="text-gray-900 bg-white font-medium"
                      >
                        {c.name}
                      </option>
                    ))}
                  </Select>

                  <Select
                    label={t('auth:volunteer_request.group')}
                    required
                    value={ministryGroupConfigId}
                    onChange={(e) => handleGroupChange(e.target.value)}
                    disabled={loadingCatalog || !churchCampusId}
                    error={fieldErrors.ministryGroupConfigId}
                  >
                    <option value="" className="text-gray-700 bg-white">
                      {!churchCampusId
                        ? t('auth:volunteer_request.select_campus_first')
                        : filteredGroups.length === 0
                          ? t('auth:volunteer_request.no_groups_for_campus')
                          : t('auth:volunteer_request.select_group_item')}
                    </option>
                    {filteredGroups.map((g) => (
                      <option
                        key={g.id}
                        value={g.id}
                        className="text-gray-900 bg-white font-medium"
                      >
                        {g.name}
                      </option>
                    ))}
                  </Select>

                  <Select
                    label={t('auth:volunteer_request.role')}
                    required
                    value={requestedRole}
                    onChange={(e) =>
                      handleRoleChange(e.target.value as VolunteerRole)
                    }
                    disabled={!ministryGroupConfigId}
                    error={fieldErrors.requestedRole}
                  >
                    <option value="" className="text-gray-700 bg-white">
                      {!ministryGroupConfigId
                        ? t('auth:volunteer_request.select_group_first')
                        : t('auth:volunteer_request.select_role_item')}
                    </option>
                    {ROLE_OPTIONS.map((opt) => (
                      <option
                        key={opt.value}
                        value={opt.value}
                        className="text-gray-900 bg-white font-medium"
                      >
                        {opt.label}
                      </option>
                    ))}
                  </Select>

                  {requestedRole &&
                    requestedRole !== VolunteerRole.GROUP_COORDINATOR && (
                      <Select
                        label={t('auth:volunteer_request.area')}
                        required
                        value={ministryAreaId}
                        onChange={(e) => {
                          setMinistryAreaId(e.target.value);
                          clearError('ministryAreaId');
                        }}
                        disabled={
                          loadingCatalog ||
                          !churchCampusId ||
                          !ministryGroupConfigId
                        }
                        error={fieldErrors.ministryAreaId}
                      >
                        <option value="" className="text-gray-700 bg-white">
                          {filteredAreas.length === 0
                            ? t('auth:volunteer_request.no_areas_available')
                            : t('auth:volunteer_request.select_area_item')}
                        </option>
                        {filteredAreas.map((a) => (
                          <option
                            key={a.id}
                            value={a.id}
                            className="text-gray-900 bg-white font-medium"
                          >
                            {a.name}
                          </option>
                        ))}
                      </Select>
                    )}
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <Button
                  type="submit"
                  block
                  loading={submitting}
                  className="rounded-2xl py-3.5 text-base font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/25 transition-all cursor-pointer"
                >
                  {submitting
                    ? t('auth:volunteer_request.submitting')
                    : t('auth:volunteer_request.submit')}
                </Button>
                <p className="text-[11px] text-center text-gray-400 mt-2">
                  {t('auth:volunteer_request.privacy_notice')}
                </p>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};

export default VolunteerRequestPublicView;
