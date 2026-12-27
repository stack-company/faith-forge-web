import { SelectorOption } from '../common-types/global';
import { UserExperienceEnum, UserRole } from '../utils/auth';
import { EntityState } from './Church';
import { ReduxDefaultStateWithoutData } from './Redux';

export enum UserGender {
  FEMALE = 'Femenino',
  MALE = 'Masculino',
}

export enum UserGenderCode {
  FEMALE = 'F',
  MALE = 'M',
}

export const USER_GENDER_MAPPER = {
  [UserGender.FEMALE]: UserGenderCode.FEMALE,
  [UserGender.MALE]: UserGenderCode.MALE,
};

export const USER_GENDER_CODE_MAPPER = {
  [UserGenderCode.FEMALE]: UserGender.FEMALE,
  [UserGenderCode.MALE]: UserGender.MALE,
};

export const userGenderSelect = [
  { value: UserGenderCode.MALE, label: UserGender.MALE },
  { value: UserGenderCode.FEMALE, label: UserGender.FEMALE },
];

export enum UserIdType {
  CC = 'CC',
  TI = 'TI',
  RC = 'RC',
  CE = 'CE',
  PS = 'PS',
}

export enum IdType {
  CC = 'Cédula de Ciudadanía',
  TI = 'Tarjeta de Identidad',
  RC = 'Registro Cívil',
  CE = 'Cédula de Extranjería',
  PS = 'Pasaporte',
}

export const ID_TYPE_MAPPER = {
  [IdType.CC]: UserIdType.CC,
  [IdType.TI]: UserIdType.TI,
  [IdType.RC]: UserIdType.RC,
  [IdType.CE]: UserIdType.CE,
  [IdType.PS]: UserIdType.PS,
};

export const ID_TYPE_CODE_MAPPER = {
  [UserIdType.CC]: IdType.CC,
  [UserIdType.TI]: IdType.TI,
  [UserIdType.RC]: IdType.RC,
  [UserIdType.CE]: IdType.CE,
  [UserIdType.PS]: IdType.PS,
};

export const idTypeSelect = [
  { value: UserIdType.CC, label: IdType.CC },
  { value: UserIdType.TI, label: IdType.TI },
  { value: UserIdType.RC, label: IdType.RC },
  { value: UserIdType.CE, label: IdType.CE },
  { value: UserIdType.PS, label: IdType.PS },
];

export const idGuardianTypeSelect = [
  { value: UserIdType.CC, label: IdType.CC },
  { value: UserIdType.TI, label: IdType.TI },
  { value: UserIdType.CE, label: IdType.CE },
  { value: UserIdType.PS, label: IdType.PS },
];

export const idKidTypeSelect = [
  { value: UserIdType.RC, label: IdType.RC },
  { value: UserIdType.TI, label: IdType.TI },
  { value: UserIdType.CE, label: IdType.CE },
  { value: UserIdType.PS, label: IdType.PS },
];

export interface IUser {
  id: string;
  userCode: number;
  nationalIdType?: UserIdType;
  nationalId?: string;
  firstName: string;
  lastName: string;
  dialCodePhone?: string;
  phone?: string;
  email?: string;
  gender: UserGenderCode;
  birthday?: Date;
  state: UserState;
  photoUrl?: string;
  username?: string;
  healthSecurityEntity?: string;
  roles: UserRole[];
  createdAt?: string | Date;
  /** Indicates whether this user has a non-deleted Kid record in the kids ministry. */
  isKid?: boolean;
}

export interface IUpdateUser {
  id?: string;
  nationalIdType?: UserIdType;
  nationalId?: string;
  firstName?: string;
  lastName?: string;
  dialCodePhone?: string;
  phone?: string;
  email?: string;
  gender?: UserGenderCode | string;
  birthday?: string | Date;
  state?: UserState;
  photoUrl?: string;
  username?: string;
  healthSecurityEntity?: string;
}

export interface IUpdateMyProfile {
  firstName?: string;
  lastName?: string;
  dialCodePhone?: string;
  phone?: string;
  email?: string;
  gender?: UserGenderCode | string;
  birthday?: string | Date;
  healthSecurityEntity?: string;
  photoUrl?: string;
}

export const healthSecurityEntitySelect: SelectorOption[] = [
  { id: 'COOSALUD EPS-S', name: 'COOSALUD EPS-S' },
  { id: 'NUEVA EPS', name: 'NUEVA EPS' },
  { id: 'MUTUAL SER', name: 'MUTUAL SER' },
  { id: 'ALIANSALUD EPS', name: 'ALIANSALUD EPS' },
  { id: 'SALUD TOTAL EPS S.A.', name: 'SALUD TOTAL EPS S.A.' },
  { id: 'EPS SANITAS', name: 'EPS SANITAS' },
  { id: 'EPS SURA', name: 'EPS SURA' },
  { id: 'FAMISANAR', name: 'FAMISANAR' },
  {
    id: 'SERVICIO OCCIDENTAL DE SALUD EPS SOS',
    name: 'SERVICIO OCCIDENTAL DE SALUD EPS SOS',
  },
  { id: 'SALUD MIA', name: 'SALUD MIA' },
  { id: 'COMFENALCO VALLE', name: 'COMFENALCO VALLE' },
  { id: 'COMPENSAR EPS', name: 'COMPENSAR EPS' },
  {
    id: 'EPM - EMPRESAS PUBLICAS DE MEDELLIN',
    name: 'EPM - EMPRESAS PUBLICAS DE MEDELLIN',
  },
  {
    id: 'FONDO DE PASIVO SOCIAL DE FERROCARRILES NACIONALES DE COLOMBIA',
    name: 'FONDO DE PASIVO SOCIAL DE FERROCARRILES NACIONALES DE COLOMBIA',
  },
  { id: 'CAJACOPI ATLANTICO', name: 'CAJACOPI ATLANTICO' },
  { id: 'CAPRESOCA', name: 'CAPRESOCA' },
  { id: 'COMFACHOCO', name: 'COMFACHOCO' },
  { id: 'COMFAORIENTE', name: 'COMFAORIENTE' },
  { id: 'EPS FAMILIAR DE COLOMBIA', name: 'EPS FAMILIAR DE COLOMBIA' },
  { id: 'ASMET SALUD', name: 'ASMET SALUD' },
  { id: 'EMSSANAR E.S.S.', name: 'EMSSANAR E.S.S.' },
  { id: 'CAPITAL SALUD EPS-S', name: 'CAPITAL SALUD EPS-S' },
  { id: 'SAVIA SALUD EPS', name: 'SAVIA SALUD EPS' },
  { id: 'DUSAKAWI EPSI', name: 'DUSAKAWI EPSI' },
  {
    id: 'ASOCIACION INDIGENA DEL CAUCA EPSI',
    name: 'ASOCIACION INDIGENA DEL CAUCA EPSI',
  },
  { id: 'ANAS WAYUU EPSI', name: 'ANAS WAYUU EPSI' },
  { id: 'MALLAMAS EPSI', name: 'MALLAMAS EPS' },
  { id: 'PIJAOS SALUD EPSI', name: 'PIJAOS SALUD EPSI' },
  { id: 'SALUD BÓLIVAR EPS SAS', name: 'SALUD BÓLIVAR EPS SAS' },
  { id: 'ECOPETROL', name: 'ECOPETROL' },
  { id: 'EPS SURAMERICANA S.A', name: 'EPS SURAMERICANA S.A' },
  { id: 'SALUD BOLÍVAR EPS SAS', name: 'SALUD BOLÍVAR EPS SAS' },
  { id: 'FUERZAS MILITARES', name: 'FUERZAS MILITARES' },
  { id: 'POLICIA NACIONAL SANIDAD', name: 'POLICIA NACIONAL SANIDAD' },
  { id: 'MAGISTERIO', name: 'MAGISTERIO' },
  { id: 'UNIVERSIDAD DEL ATLANTICO', name: 'UNIVERSIDAD DEL ATLANTICO' },
  {
    id: 'UNIVERSIDAD INDUSTRIAL DE SANTANDER',
    name: 'UNIVERSIDAD INDUSTRIAL DE SANTANDER',
  },
  { id: 'UNIVERSIDAD DEL VALLE', name: 'UNIVERSIDAD DEL VALLE' },
  {
    id: 'UNIVERSIDAD NACIONAL DE COLOMBIA',
    name: 'UNIVERSIDAD NACIONAL DE COLOMBIA',
  },
  { id: 'UNIVERSIDAD DEL CAUCA', name: 'UNIVERSIDAD DEL CAUCA' },
  { id: 'UNIVERSIDAD DE CARTAGENA', name: 'UNIVERSIDAD DE CARTAGENA' },
  { id: 'UNIVERSIDAD DE ANTIOQUIA', name: 'UNIVERSIDAD DE ANTIOQUIA' },
  { id: 'UNIVERSIDAD DE CORDOBA', name: 'UNIVERSIDAD DE CORDOBA' },
  { id: 'UNIVERSIDAD DE NARIÑO', name: 'UNIVERSIDAD DE NARIÑO' },
  {
    id: 'UNIVERSIDAD PEDAGOGICA Y TECNOLOGICA DE COLOMBIA - UPTC',
    name: 'UNIVERSIDAD PEDAGOGICA Y TECNOLOGICA DE COLOMBIA - UPTC',
  },
  { id: 'NO SABE', name: 'NO SABE' },
  { id: 'OTRA EPS', name: 'OTRA EPS' },
];

/** User State Enum */
export const UserState = {
  ...EntityState,
  DISABLE: 'DISABLE',
  VERIFICATION_PENDING: 'VERIFICATION_PENDING',
} as const;
export type UserState = (typeof UserState)[keyof typeof UserState];

export const userStateSelect = [
  { value: UserState.ACTIVE, label: 'Activo' },
  { value: UserState.DISABLE, label: 'Deshabilitado' },
  { value: UserState.VERIFICATION_PENDING, label: 'Pendiente de verificación' },
];

export interface IEditUser extends ReduxDefaultStateWithoutData {
  user?: IUser;
}

/** Interface for the user/person creation payload (POST /user) */
export interface ICreateUser {
  nationalId?: string;
  nationalIdType?: UserIdType;
  firstName: string;
  lastName: string;
  dialCodePhone?: string;
  phone?: string;
  photoUrl?: string;
  email?: string;
  state: UserState;
  birthday?: string | Date;
  gender: UserGenderCode | string;
  healthSecurityEntity?: string;
  churchId?: string;
}

/** Interface for user account creation payload (POST /user/account) */
export interface ICreateUserAccount {
  userId: string;
  username: string;
  password?: string;
  email?: string;
}

/** Interface for user account update/reset credentials payload (PUT /user/account) */
export interface IUpdateUserAccount {
  userId: string;
  username: string;
  password?: string;
  email?: string;
}

/** Interface for assigning a role to a user payload (POST /user/assign-role) */
export interface IAssignUserRelationRole {
  userId: string;
  userRole: UserRole;
}

/**
 * Genera un nombre de usuario sugerido basado en los nombres y apellidos.
 * Fórmula: Inicial del primer nombre + primer apellido completo + inicial del segundo apellido (si existe).
 *
 * @param {string} firstName - Nombres del usuario (ej: 'Juan Carlos')
 * @param {string} lastName - Apellidos del usuario (ej: 'Peña Merlano')
 * @returns {string} Nombre de usuario normalizado en minúsculas (ej: 'jpenam')
 */
export function generateSuggestedUsername(
  firstName: string,
  lastName: string,
): string {
  if (!firstName || !lastName) return '';

  const cleanFirst = firstName
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ñ/g, 'n');

  const cleanLast = lastName
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ñ/g, 'n');

  const firstNames = cleanFirst.split(/\s+/).filter(Boolean);
  const lastNames = cleanLast.split(/\s+/).filter(Boolean);

  if (firstNames.length === 0 || lastNames.length === 0) return '';

  const firstInitial = firstNames[0].charAt(0);
  const primaryLastName = lastNames[0];
  const secondLastInitial = lastNames.length > 1 ? lastNames[1].charAt(0) : '';

  const rawUsername = `${firstInitial}${primaryLastName}${secondLastInitial}`;
  return rawUsername.replace(/[^a-z0-9]/g, '');
}

/**
 * Genera una contraseña temporal sugerida por defecto.
 * Combina el prefijo institucional, el año en curso y dígitos aleatorios para cumplir con estándares de seguridad.
 *
 * @returns {string} Contraseña temporal sugerida (ej: 'Igle2026*742').
 */
export function generateTemporaryPassword(): string {
  const currentYear = new Date().getFullYear();
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  return `Igle${currentYear}*${randomSuffix}`;
}

export enum InAppNotificationType {
  URGENT_NOTICE = 'URGENT_NOTICE',
  KID_REGISTERED = 'KID_REGISTERED',
  GUARDIAN_RESPONSE = 'GUARDIAN_RESPONSE',
  SERVICE_REMINDER = 'SERVICE_REMINDER',
  GENERAL = 'GENERAL',
}

export type InAppNotificationTypeValue =
  InAppNotificationType | `${InAppNotificationType}`;

export interface IInAppNotification {
  id: string;
  userId: string;
  experience?: UserExperienceEnum | 'ALL' | string;
  type: InAppNotificationType | `${InAppNotificationType}`;
  title: string;
  body: string;
  kidId?: string;
  kidName?: string;
  kidGroupName?: string;
  guardianId?: string;
  guardianName?: string;
  reason?: string;
  status?: 'PENDING' | 'ACKNOWLEDGED';
  read: boolean;
  createdAt: string;
  data?: Record<string, unknown>;
}

export interface IInAppNotificationsResponse {
  notifications: IInAppNotification[];
  unreadCount: number;
}

export interface IActivationTokenResponse {
  token: string;
  expiresInSeconds: number;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    nationalId?: string;
    nationalIdType?: UserIdType;
    phone?: string;
    dialCodePhone?: string;
    email?: string;
    hasPassword: boolean;
  };
}

export interface IVerifyActivationTokenResponse {
  valid: boolean;
  alreadyHasAccount?: boolean;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    nationalId?: string;
    nationalIdType?: UserIdType;
    phone?: string;
    dialCodePhone?: string;
    email?: string;
    username?: string;
    hasPassword: boolean;
  };
}

export interface ICompleteAccountSetupPayload {
  token: string;
  email?: string;
  password: string;
}

export interface ICompleteAccountSetupResponse {
  success: boolean;
  token: string;
  refreshToken: string;
  user: IUser;
  message: string;
}
