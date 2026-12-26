import { UserExperienceEnum, UserRole } from '../utils/auth';
import { EntityState, IChurchCampus, IChurchMeeting } from './Church';
import {
  IMinistry,
  IMinistryArea,
  IMinistryGroupConfig,
  IServiceAreaGroup,
} from './Ministry';
import { IUser } from './User';

export const MinistryVolunteerStateEnum = { ...EntityState } as const;
export type MinistryVolunteerStateEnum =
  (typeof MinistryVolunteerStateEnum)[keyof typeof MinistryVolunteerStateEnum];

export const ChurchMemberStateEnum = { ...EntityState } as const;
export type ChurchMemberStateEnum =
  (typeof ChurchMemberStateEnum)[keyof typeof ChurchMemberStateEnum];

export const MinistryVolunteerAssignmentStateEnum = { ...EntityState } as const;
export type MinistryVolunteerAssignmentStateEnum =
  (typeof MinistryVolunteerAssignmentStateEnum)[keyof typeof MinistryVolunteerAssignmentStateEnum];

export enum VolunteerRole {
  VOLUNTEER = 'VOLUNTEER',
  SUPERVISOR = 'SUPERVISOR',
  GROUP_COORDINATOR = 'GROUP_COORDINATOR',
  AREA_GENERAL_COORDINATOR = 'AREA_GENERAL_COORDINATOR',
  MINISTRY_GENERAL_COORDINATOR = 'MINISTRY_GENERAL_COORDINATOR',
}

export interface IVolunteer {
  id: string;
  userId: string;
  churchId?: string;
  roles?: UserRole[];
  state?: MinistryVolunteerStateEnum;
  user?: Partial<IUser>;
  assignments?: IVolunteerAssignment[];
  assignmentHistory?: IVolunteerAssignment[];
}

export interface IChurchMember {
  id: string;
  userId: string;
  churchId: string;
  state?: ChurchMemberStateEnum;
  user?: Partial<IUser>;
  assignments?: IVolunteerAssignment[];
  assignmentHistory?: IVolunteerAssignment[];
}

export interface IVolunteerAssignment {
  id: string;
  volunteerId?: string;
  /** @deprecated Use churchMemberId instead */
  ministryVolunteerId?: string;
  churchMemberId?: string;
  role: VolunteerRole;
  serviceAreaGroupId?: string;
  ministryGroupConfigId?: string;
  ministryAreaId?: string;
  ministryId?: string;
  churchCampusId?: string;
  state?: MinistryVolunteerAssignmentStateEnum;
  startedAt?: string | Date;
  endedAt?: string | Date | null;
  assignedByUserId?: string | null;
  endedByUserId?: string | null;
  endedReason?: string | null;
  assignedByUser?: Partial<IUser>;
  endedByUser?: Partial<IUser>;
  volunteer?: IVolunteer;
  ministryVolunteer?: IVolunteer;
  churchMember?: IChurchMember;
  user?: Partial<IUser>;
  serviceAreaGroup?: IServiceAreaGroup;
  ministryGroupConfig?: IMinistryGroupConfig;
  ministryArea?: IMinistryArea;
  ministry?: IMinistry;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface UpdateVolunteerAssignmentPayload {
  id: string;
  role?: VolunteerRole;
  serviceAreaGroupId?: string;
  ministryGroupConfigId?: string;
  ministryAreaId?: string;
  ministryId?: string;
  state?: MinistryVolunteerAssignmentStateEnum;
}

export interface DeleteVolunteerAssignmentPayload {
  assignmentId: string;
  endedReason?: string;
}

/**
 * Volunteer attendance status recorded during a church meeting.
 */
export enum VolunteerAttendanceStatus {
  ATTENDED = 'ATTENDED',
  LATE = 'LATE',
  EXCUSED = 'EXCUSED',
  UNEXCUSED = 'UNEXCUSED',
  EXEMPT = 'EXEMPT',
}

export interface IVolunteerAttendance {
  id: string;
  volunteerAssignmentId: string;
  churchMeetingId: string;
  attendanceDate: string | Date;
  attendanceTakeDate?: string | Date;
  attendanceStatus: VolunteerAttendanceStatus;
  meeting?: IChurchMeeting;
  volunteerAssignment?: IVolunteerAssignment;
}

/**
 * Summary response containing attendance metrics and counters for a meeting and group.
 */
export interface IVolunteerAttendanceSummary {
  churchMeetingId: string;
  ministryGroupConfigId?: string;
  total: number;
  counts: {
    taken: number;
    pending: number;
    attended: number;
    late: number;
    excused: number;
    unexcused: number;
    exempt: number;
  };
}

export interface CreateVolunteerAttendancePayload {
  id?: string;
  churchMeetingId: string;
  volunteerAssignmentId: string;
  attendanceDate: string;
  attendanceTakeDate?: string;
  attendanceStatus?: VolunteerAttendanceStatus;
}

export interface BatchCreateVolunteerAttendancePayload {
  items: CreateVolunteerAttendancePayload[];
}

export interface GetVolunteersPayload {
  page?: number;
  limit?: number;
  order?: 'ASC' | 'DESC';
  ministryId?: string;
  churchCampusId?: string;
  role?: VolunteerRole;
  search?: string;
  state?: MinistryVolunteerStateEnum;
}

export interface GetVolunteerAssignmentsPayload {
  page?: number;
  limit?: number;
  order?: 'ASC' | 'DESC';
  ministryId?: string;
  churchCampusId?: string;
  ministryAreaId?: string;
  ministryGroupConfigId?: string;
  serviceAreaGroupId?: string;
  volunteerId?: string;
  role?: VolunteerRole;
  state?: MinistryVolunteerAssignmentStateEnum;
}

export interface GetVolunteerAttendancePayload {
  page?: number;
  limit?: number;
  order?: 'ASC' | 'DESC';
  churchMeetingId?: string;
  churchCampusId?: string;
  ministryId?: string;
  ministryAreaId?: string;
  serviceAreaGroupId?: string;
  ministryGroupConfigId?: string;
  volunteerAssignmentId?: string;
  attendanceDate?: string;
  from?: string;
  to?: string;
}

export enum VolunteerApplicationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export interface IVolunteerApplication {
  id: string;
  userId: string;
  churchCampusId: string;
  ministryAreaId?: string;
  ministryGroupConfigId: string;
  requestedRole: VolunteerRole;
  status: VolunteerApplicationStatus;
  reviewedByUserId?: string;
  reviewedAt?: string | Date;
  rejectionReason?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  churchCampus?: IChurchCampus;
  ministryArea?: IMinistryArea;
  ministryGroupConfig?: IMinistryGroupConfig;
  user?: Partial<IUser>;
  reviewedByUser?: Partial<IUser>;
}

export interface ICheckVolunteerUserResponse {
  exists: boolean;
  userId?: string;
  maskedFirstName?: string;
  maskedLastName?: string;
  maskedPhone?: string;
  maskedEmail?: string;
  hasBirthday?: boolean;
  hasPhone?: boolean;
  hasEmail?: boolean;
}

export interface CreateVolunteerApplicationPayload {
  userId?: string;
  firstName?: string;
  lastName?: string;
  nationalIdType?: string;
  nationalId?: string;
  birthday?: string;
  gender?: string;
  dialCodePhone?: string;
  phone?: string;
  email?: string;
  churchCampusId: string;
  ministryAreaId?: string;
  ministryGroupConfigId: string;
  requestedRole: VolunteerRole;
}

export interface GetVolunteerApplicationsPayload {
  page?: number;
  limit?: number;
  order?: 'ASC' | 'DESC';
  status?: VolunteerApplicationStatus | 'ALL';
  churchCampusId?: string;
  ministryAreaId?: string;
  ministryGroupConfigId?: string;
  search?: string;
  force?: boolean;
}

export interface RejectVolunteerApplicationPayload {
  id: string;
  reason?: string;
}

export interface IPublicVolunteerCatalog {
  campuses: IChurchCampus[];
  ministryAreas: IMinistryArea[];
  ministryGroupConfigs: IMinistryGroupConfig[];
  serviceAreaGroups?: IServiceAreaGroup[];
  availableRoles: VolunteerRole[];
}

export const VolunteerPermissionGrantStateEnum = { ...EntityState } as const;
export type VolunteerPermissionGrantStateEnum =
  (typeof VolunteerPermissionGrantStateEnum)[keyof typeof VolunteerPermissionGrantStateEnum];

export interface IVolunteerPermissionGrant {
  id: string;
  userId: string;
  churchId: string;
  permission: string;
  grantedByUserId: string;
  reason?: string;
  state?: VolunteerPermissionGrantStateEnum;
  expiresAt?: string | Date;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  grantedByUser?: Partial<IUser>;
}

export interface CreateVolunteerPermissionGrantPayload {
  userId: string;
  churchId: string;
  permission: string;
  reason?: string;
  expiresAt?: string;
}

export interface IVolunteerAreaAssignmentContext {
  id: string;
  name: string;
  scope?: import('./Ministry').MinistryAreaScope;
  role: VolunteerRole;
  permissions: string[];
  serviceAreaGroupId?: string;
  ministryId?: string;
  ministryName?: string;
}

export interface IVolunteerGroupConfigContext {
  id: string;
  name: string;
  position: number;
  areas: IVolunteerAreaAssignmentContext[];
  groupRole?: VolunteerRole;
  groupPermissions?: string[];
}

export interface IVolunteerMinistryCoordinatorContext {
  ministryId: string;
  ministryName: string;
  ministryType?: string;
  role: VolunteerRole;
  permissions: string[];
}

export interface IVolunteerCampusContext {
  id: string;
  name: string;
  position?: number;
  groups: IVolunteerGroupConfigContext[];
  areaCoordinates: IVolunteerAreaAssignmentContext[];
  ministryCoordinators?: IVolunteerMinistryCoordinatorContext[];
}

export interface IVolunteerContextResponse {
  permissions: string[];
  isChurchVolunteer: boolean;
  campuses: IVolunteerCampusContext[];
  hasActiveGrants?: boolean;
}

export interface IUserOverviewResponse {
  experiences: UserExperienceEnum[];
  permissions: string[];
  volunteerContext?: IVolunteerContextResponse;
}
