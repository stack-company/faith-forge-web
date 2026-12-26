import { ServiceAreaGroupStateEnum, VolunteerRole } from '@/libs/models';
import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import VolunteerRequestPublicView from './VolunteerRequestPublicView';

const mockCheckVolunteerUser = vi.fn();
const mockCreateVolunteerApplication = vi.fn();
const mockCatalogData = {
  campuses: [{ id: 'campus-1', name: 'Sede Norte' }],
  ministryAreas: [
    {
      id: 'area-1',
      name: 'Registro',
      ministry: { id: 'min-1', name: 'Kids', churchCampusId: 'campus-1' },
    },
  ],
  ministryGroupConfigs: [
    {
      id: 'group-1',
      name: 'Domingo 9AM',
      ministry: { id: 'min-1', name: 'Kids', churchCampusId: 'campus-1' },
    },
  ],
  serviceAreaGroups: [
    {
      id: 'sag-1',
      churchCampusId: 'campus-1',
      ministryAreaId: 'area-1',
      ministryGroupConfigId: 'group-1',
      state: ServiceAreaGroupStateEnum.ACTIVE,
    },
  ],
  availableRoles: [
    VolunteerRole.VOLUNTEER,
    VolunteerRole.SUPERVISOR,
    VolunteerRole.GROUP_COORDINATOR,
  ],
};

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

vi.mock('@/libs/state/redux/api/churchApi', () => ({
  useResolveChurchTenantQuery: () => ({
    data: { id: 'church-1', name: 'Iglesia Test' },
    isLoading: false,
  }),
  useGetPublicVolunteerCatalogQuery: () => ({
    data: mockCatalogData,
    isLoading: false,
  }),
  useLazyCheckVolunteerUserQuery: () => [
    (args: unknown) => ({ unwrap: () => mockCheckVolunteerUser(args) }),
    { isFetching: false },
  ],
  useCreateVolunteerApplicationMutation: () => [
    (args: unknown) => ({ unwrap: () => mockCreateVolunteerApplication(args) }),
    { isLoading: false },
  ],
}));

const renderView = () =>
  render(
    <MemoryRouter>
      <VolunteerRequestPublicView />
    </MemoryRouter>,
  );

const findControlByLabel = (
  labelText: string,
): HTMLInputElement | HTMLSelectElement | null => {
  const label = screen.queryByText(labelText, { selector: 'label' });
  if (!label) return null;
  let current: HTMLElement | null = label.parentElement;
  while (current) {
    const control = current.querySelector<HTMLInputElement | HTMLSelectElement>(
      'input, select',
    );
    if (control) return control;
    current = current.parentElement;
  }
  return null;
};

const getControlByLabel = (
  labelText: string,
): HTMLInputElement | HTMLSelectElement => {
  const control = findControlByLabel(labelText);
  if (!control) throw new Error(`Control not found for label: ${labelText}`);
  return control;
};

describe('VolunteerRequestPublicView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows only missing birthday and phone fields for an identified existing user and submits them with userId', async () => {
    mockCheckVolunteerUser.mockResolvedValueOnce({
      exists: true,
      userId: 'user-existing-1',
      maskedFirstName: 'Ca****',
      maskedLastName: 'Pe***',
      maskedEmail: 'c***@t***.com',
      hasBirthday: false,
      hasPhone: false,
      hasEmail: true,
    });
    mockCreateVolunteerApplication.mockResolvedValueOnce({
      message: 'Postulación registrada exitosamente',
      id: 'app-1',
    });

    renderView();

    fireEvent.change(getControlByLabel('auth:volunteer_request.id_type'), {
      target: { value: 'CC' },
    });
    fireEvent.change(getControlByLabel('auth:volunteer_request.id_number'), {
      target: { value: '1047480449' },
    });
    fireEvent.click(
      screen.getByRole('button', {
        name: /auth:volunteer_request\.check_my_data/i,
      }),
    );

    await waitFor(() => {
      expect(
        screen.getByText('auth:volunteer_request.missing_data_title'),
      ).toBeInTheDocument();
    });

    expect(
      findControlByLabel('auth:volunteer_request.birthday'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('auth:volunteer_request.phone'),
    ).toBeInTheDocument();
    expect(findControlByLabel('auth:volunteer_request.first_name')).toBeNull();
    expect(findControlByLabel('auth:volunteer_request.last_name')).toBeNull();
    expect(findControlByLabel('auth:volunteer_request.gender')).toBeNull();
    expect(findControlByLabel('auth:volunteer_request.email')).toBeNull();

    fireEvent.change(getControlByLabel('auth:volunteer_request.birthday'), {
      target: { value: '2000-05-10' },
    });
    fireEvent.change(screen.getByPlaceholderText('300 123 4567'), {
      target: { value: '3001234567' },
    });
    fireEvent.change(getControlByLabel('auth:volunteer_request.campus'), {
      target: { value: 'campus-1' },
    });
    fireEvent.change(getControlByLabel('auth:volunteer_request.group'), {
      target: { value: 'group-1' },
    });
    fireEvent.change(getControlByLabel('auth:volunteer_request.role'), {
      target: { value: VolunteerRole.VOLUNTEER },
    });
    fireEvent.change(getControlByLabel('auth:volunteer_request.area'), {
      target: { value: 'area-1' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /auth:volunteer_request\.submit/i }),
    );

    await waitFor(() => {
      expect(mockCreateVolunteerApplication).toHaveBeenCalledWith({
        userId: 'user-existing-1',
        churchCampusId: 'campus-1',
        ministryAreaId: 'area-1',
        ministryGroupConfigId: 'group-1',
        requestedRole: VolunteerRole.VOLUNTEER,
        birthday: '2000-05-10',
        dialCodePhone: '+57',
        phone: '3001234567',
      });
    });
  });

  it('shows an error toast and keeps check state unverified when check-user fails', async () => {
    mockCheckVolunteerUser.mockRejectedValueOnce({
      status: 403,
      detail: 'Tu cuenta se encuentra deshabilitada.',
    });

    renderView();

    fireEvent.change(getControlByLabel('auth:volunteer_request.id_type'), {
      target: { value: 'CC' },
    });
    fireEvent.change(getControlByLabel('auth:volunteer_request.id_number'), {
      target: { value: '1047480449' },
    });
    fireEvent.click(
      screen.getByRole('button', {
        name: /auth:volunteer_request\.check_my_data/i,
      }),
    );

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Tu cuenta se encuentra deshabilitada.',
      );
    });

    expect(
      screen.queryByText('auth:volunteer_request.no_prev_record_title'),
    ).not.toBeInTheDocument();
    expect(findControlByLabel('auth:volunteer_request.first_name')).toBeNull();
    expect(
      screen.getByRole('button', {
        name: /auth:volunteer_request\.check_my_data/i,
      }),
    ).toBeInTheDocument();
  });

  it('renders the full personal form and submits cleanly when user does not exist yet', async () => {
    mockCheckVolunteerUser.mockResolvedValueOnce({ exists: false });
    mockCreateVolunteerApplication.mockResolvedValueOnce({
      message: 'Postulación registrada exitosamente',
      id: 'app-2',
    });

    renderView();

    fireEvent.change(getControlByLabel('auth:volunteer_request.id_type'), {
      target: { value: 'TI' },
    });
    fireEvent.change(getControlByLabel('auth:volunteer_request.id_number'), {
      target: { value: '1201264539' },
    });
    fireEvent.click(
      screen.getByRole('button', {
        name: /auth:volunteer_request\.check_my_data/i,
      }),
    );

    await waitFor(() => {
      expect(
        screen.getByText('auth:volunteer_request.no_prev_record_title'),
      ).toBeInTheDocument();
    });

    fireEvent.change(getControlByLabel('auth:volunteer_request.first_name'), {
      target: { value: 'Valery Sofia' },
    });
    fireEvent.change(getControlByLabel('auth:volunteer_request.last_name'), {
      target: { value: 'Quintero Berrio' },
    });
    fireEvent.change(getControlByLabel('auth:volunteer_request.birthday'), {
      target: { value: '2017-07-07' },
    });
    fireEvent.change(getControlByLabel('auth:volunteer_request.gender'), {
      target: { value: 'F' },
    });
    fireEvent.change(getControlByLabel('auth:volunteer_request.campus'), {
      target: { value: 'campus-1' },
    });
    fireEvent.change(getControlByLabel('auth:volunteer_request.group'), {
      target: { value: 'group-1' },
    });
    fireEvent.change(getControlByLabel('auth:volunteer_request.role'), {
      target: { value: VolunteerRole.VOLUNTEER },
    });
    fireEvent.change(getControlByLabel('auth:volunteer_request.area'), {
      target: { value: 'area-1' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /auth:volunteer_request\.submit/i }),
    );

    await waitFor(() => {
      expect(mockCreateVolunteerApplication).toHaveBeenCalledWith({
        churchCampusId: 'campus-1',
        ministryAreaId: 'area-1',
        ministryGroupConfigId: 'group-1',
        requestedRole: VolunteerRole.VOLUNTEER,
        firstName: 'Valery Sofia',
        lastName: 'Quintero Berrio',
        nationalIdType: 'TI',
        nationalId: '1201264539',
        birthday: '2017-07-07',
        gender: 'F',
        dialCodePhone: undefined,
        phone: undefined,
        email: undefined,
      });
    });
  });
});
