import {
  HttpRequestMethod,
  MicroserviceEnum,
} from '@/libs/common-types/global';
import {
  ICompleteAccountSetupPayload,
  ICompleteAccountSetupResponse,
  IInAppNotificationsResponse,
  IUpdateMyProfile,
  IUser,
  IUserOverviewResponse,
  IVerifyActivationTokenResponse,
} from '@/libs/models';

import { UserExperienceEnum } from '@/libs/utils/auth';
import { baseApi } from './baseApi';

/**
 * RTK Query endpoints for the User microservice.
 * Provides user identity, notification center, and holistic overview of system experiences and permissions.
 */
export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyOverview: builder.query<IUserOverviewResponse, void>({
      query: () => ({
        microservice: MicroserviceEnum.User,
        url: '/user/me/overview',
        method: HttpRequestMethod.GET,
      }),
      providesTags: ['UserOverview'],
    }),

    updateMyProfile: builder.mutation<IUser, IUpdateMyProfile>({
      query: (data) => ({
        microservice: MicroserviceEnum.User,
        url: '/user/me',
        method: HttpRequestMethod.PUT,
        data,
      }),
      invalidatesTags: ['UserOverview'],
    }),

    getVapidPublicKey: builder.query<
      { publicKey: string },
      { token?: string } | void
    >({
      query: (args) => ({
        microservice: MicroserviceEnum.User,
        url: '/push/vapid-public-key',
        method: HttpRequestMethod.GET,
        headers: args?.token
          ? { Authorization: `Bearer ${args.token}` }
          : undefined,
      }),
    }),

    subscribePushNotification: builder.mutation<
      { success: boolean },
      { subscription: unknown; token?: string }
    >({
      query: (payload) => ({
        microservice: MicroserviceEnum.User,
        url: '/push/subscribe',
        method: HttpRequestMethod.POST,
        data: { subscription: payload.subscription },
        headers: payload.token
          ? { Authorization: `Bearer ${payload.token}` }
          : undefined,
      }),
    }),

    unsubscribePushNotification: builder.mutation<
      { success: boolean },
      { endpoint: string }
    >({
      query: (payload) => ({
        microservice: MicroserviceEnum.User,
        url: '/push/unsubscribe',
        method: HttpRequestMethod.DELETE,
        data: payload,
      }),
    }),

    getInAppNotifications: builder.query<
      IInAppNotificationsResponse,
      { experience?: UserExperienceEnum } | void
    >({
      query: (args) => ({
        microservice: MicroserviceEnum.User,
        url: '/user/notifications',
        method: HttpRequestMethod.GET,
        params: args?.experience ? { experience: args.experience } : undefined,
      }),
      providesTags: ['Notification'],
    }),

    markInAppNotificationAsRead: builder.mutation<{ success: boolean }, string>(
      {
        query: (id) => ({
          microservice: MicroserviceEnum.User,
          url: `/user/notifications/${id}/read`,
          method: HttpRequestMethod.PATCH,
        }),
        invalidatesTags: ['Notification'],
      },
    ),

    respondInAppNotification: builder.mutation<
      { success: boolean; message: string },
      { notificationId: string; response: string; message?: string }
    >({
      query: ({ notificationId, ...data }) => ({
        microservice: MicroserviceEnum.User,
        url: `/user/notifications/${notificationId}/respond`,
        method: HttpRequestMethod.POST,
        data,
      }),
      invalidatesTags: ['Notification'],
    }),

    deleteInAppNotification: builder.mutation<
      { success: boolean; message?: string },
      string
    >({
      query: (id) => ({
        microservice: MicroserviceEnum.User,
        url: `/user/notifications/${id}`,
        method: HttpRequestMethod.DELETE,
      }),
      invalidatesTags: ['Notification'],
    }),

    clearReadInAppNotifications: builder.mutation<
      { success: boolean; deletedCount: number },
      void
    >({
      query: () => ({
        microservice: MicroserviceEnum.User,
        url: '/user/notifications/read',
        method: HttpRequestMethod.DELETE,
      }),
      invalidatesTags: ['Notification'],
    }),

    getPendingTerms: builder.query<
      {
        hasPending: boolean;
        pendingTerms: Array<{
          termsType: string;
          requiredVersion: string;
          title: string;
          mandatory: boolean;
          accepted: boolean;
          acceptedVersion?: string;
          acceptedAt?: string;
        }>;
      },
      void
    >({
      query: () => ({
        microservice: MicroserviceEnum.User,
        url: '/user/terms/pending',
        method: HttpRequestMethod.GET,
      }),
      providesTags: ['UserTerms'],
    }),

    acceptTerms: builder.mutation<
      { success: boolean; id: string; acceptedAt: string },
      {
        termsType: string;
        version: string;
        channel?: string;
        churchId?: string;
        metadata?: Record<string, any>;
      }
    >({
      query: (data) => ({
        microservice: MicroserviceEnum.User,
        url: '/user/terms/accept',
        method: HttpRequestMethod.POST,
        data,
      }),
      invalidatesTags: ['UserTerms'],
    }),

    getMyTermsAcceptances: builder.query<any[], void>({
      query: () => ({
        microservice: MicroserviceEnum.User,
        url: '/user/terms/my-acceptances',
        method: HttpRequestMethod.GET,
      }),
      providesTags: ['UserTerms'],
    }),

    verifyActivationToken: builder.query<
      IVerifyActivationTokenResponse,
      { token: string }
    >({
      query: ({ token }) => ({
        microservice: MicroserviceEnum.User,
        url: '/auth/verify-activation-token',
        method: HttpRequestMethod.GET,
        params: { token },
      }),
    }),

    completeAccountSetup: builder.mutation<
      ICompleteAccountSetupResponse,
      ICompleteAccountSetupPayload
    >({
      query: (data) => ({
        microservice: MicroserviceEnum.User,
        url: '/auth/complete-account-setup',
        method: HttpRequestMethod.POST,
        data,
      }),
    }),

    searchUserByNationalId: builder.query<
      IUser | null,
      { nationalId: string; nationalIdType?: string }
    >({
      query: ({ nationalId, nationalIdType }) => ({
        microservice: MicroserviceEnum.User,
        url: '/user/search-by-national-id',
        method: HttpRequestMethod.GET,
        params: { nationalId, ...(nationalIdType ? { nationalIdType } : {}) },
      }),
      transformResponse: (response: IUser | '' | null | undefined) =>
        response && typeof response === 'object' && response.id
          ? response
          : null,
    }),

    getGlobalUsers: builder.query<
      {
        data: IUser[];
        currentPage?: number;
        totalPages?: number;
        total?: number;
      },
      {
        page?: number;
        limit?: number;
        filterByFirstName?: string;
        filterByLastName?: string;
        filterByNationalId?: string;
        filterByHasNationalId?: boolean;
        filterByIsKid?: boolean;
      } | void
    >({
      query: (params) => ({
        microservice: MicroserviceEnum.User,
        url: '/users',
        method: HttpRequestMethod.GET,
        params: params || undefined,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: 'User' as const, id })),
              { type: 'User', id: 'LIST' },
            ]
          : [{ type: 'User', id: 'LIST' }],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetMyOverviewQuery,
  useLazyGetMyOverviewQuery,
  useUpdateMyProfileMutation,
  useGetVapidPublicKeyQuery,
  useLazyGetVapidPublicKeyQuery,
  useSubscribePushNotificationMutation,
  useUnsubscribePushNotificationMutation,
  useGetInAppNotificationsQuery,
  useLazyGetInAppNotificationsQuery,
  useMarkInAppNotificationAsReadMutation,
  useRespondInAppNotificationMutation,
  useDeleteInAppNotificationMutation,
  useClearReadInAppNotificationsMutation,
  useGetPendingTermsQuery,
  useLazyGetPendingTermsQuery,
  useAcceptTermsMutation,
  useGetMyTermsAcceptancesQuery,
  useVerifyActivationTokenQuery,
  useLazyVerifyActivationTokenQuery,
  useCompleteAccountSetupMutation,
  useSearchUserByNationalIdQuery,
  useLazySearchUserByNationalIdQuery,
  useGetGlobalUsersQuery,
  useLazyGetGlobalUsersQuery,
} = userApi;
