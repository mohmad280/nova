import type { QueryKey, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import type { AdminAnalytics, Attendance, AttendanceInput, AttendanceReport, AuthResponse, Event, EventInput, EventPlan, EventPlanRequest, EventStats, EventUpdate, Feedback, FeedbackInput, HealthStatus, LearningPath, ListEventsParams, LoginInput, Notification, NotificationInput, NotificationSendResult, OrganizerAnalytics, ProfileUpdate, RecommendedEvent, Registration, RegistrationInput, RegistrationWithEvent, RegistrationWithUser, StudentAnalytics, User, UserRegisterInput } from './api.schemas';
import { customFetch } from '../custom-fetch';
import type { ErrorType, BodyType } from '../custom-fetch';
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
export declare const getHealthCheckUrl: () => string;
/**
 * @summary Health check
 */
export declare const healthCheck: (options?: RequestInit) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: QueryKey;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
/**
 * @summary Health check
 */
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getRegisterUserUrl: () => string;
/**
 * @summary Register a new user
 */
export declare const registerUser: (userRegisterInput: UserRegisterInput, options?: RequestInit) => Promise<AuthResponse>;
export declare const getRegisterUserMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof registerUser>>, TError, {
        data: BodyType<UserRegisterInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof registerUser>>, TError, {
    data: BodyType<UserRegisterInput>;
}, TContext>;
export type RegisterUserMutationResult = NonNullable<Awaited<ReturnType<typeof registerUser>>>;
export type RegisterUserMutationBody = BodyType<UserRegisterInput>;
export type RegisterUserMutationError = ErrorType<void>;
/**
* @summary Register a new user
*/
export declare const useRegisterUser: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof registerUser>>, TError, {
        data: BodyType<UserRegisterInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof registerUser>>, TError, {
    data: BodyType<UserRegisterInput>;
}, TContext>;
export declare const getLoginUserUrl: () => string;
/**
 * @summary Log in
 */
export declare const loginUser: (loginInput: LoginInput, options?: RequestInit) => Promise<AuthResponse>;
export declare const getLoginUserMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof loginUser>>, TError, {
        data: BodyType<LoginInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof loginUser>>, TError, {
    data: BodyType<LoginInput>;
}, TContext>;
export type LoginUserMutationResult = NonNullable<Awaited<ReturnType<typeof loginUser>>>;
export type LoginUserMutationBody = BodyType<LoginInput>;
export type LoginUserMutationError = ErrorType<void>;
/**
* @summary Log in
*/
export declare const useLoginUser: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof loginUser>>, TError, {
        data: BodyType<LoginInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof loginUser>>, TError, {
    data: BodyType<LoginInput>;
}, TContext>;
export declare const getGetCurrentUserUrl: () => string;
/**
 * @summary Get current authenticated user
 */
export declare const getCurrentUser: (options?: RequestInit) => Promise<User>;
export declare const getGetCurrentUserQueryKey: () => readonly ["/api/auth/me"];
export declare const getGetCurrentUserQueryOptions: <TData = Awaited<ReturnType<typeof getCurrentUser>>, TError = ErrorType<void>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getCurrentUser>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getCurrentUser>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetCurrentUserQueryResult = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;
export type GetCurrentUserQueryError = ErrorType<void>;
/**
 * @summary Get current authenticated user
 */
export declare function useGetCurrentUser<TData = Awaited<ReturnType<typeof getCurrentUser>>, TError = ErrorType<void>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getCurrentUser>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getUpdateProfileUrl: () => string;
/**
 * @summary Update user profile
 */
export declare const updateProfile: (profileUpdate: ProfileUpdate, options?: RequestInit) => Promise<User>;
export declare const getUpdateProfileMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateProfile>>, TError, {
        data: BodyType<ProfileUpdate>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateProfile>>, TError, {
    data: BodyType<ProfileUpdate>;
}, TContext>;
export type UpdateProfileMutationResult = NonNullable<Awaited<ReturnType<typeof updateProfile>>>;
export type UpdateProfileMutationBody = BodyType<ProfileUpdate>;
export type UpdateProfileMutationError = ErrorType<unknown>;
/**
* @summary Update user profile
*/
export declare const useUpdateProfile: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateProfile>>, TError, {
        data: BodyType<ProfileUpdate>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof updateProfile>>, TError, {
    data: BodyType<ProfileUpdate>;
}, TContext>;
export declare const getListEventsUrl: (params?: ListEventsParams) => string;
/**
 * @summary List and filter events
 */
export declare const listEvents: (params?: ListEventsParams, options?: RequestInit) => Promise<Event[]>;
export declare const getListEventsQueryKey: (params?: ListEventsParams) => readonly ["/api/events", ...ListEventsParams[]];
export declare const getListEventsQueryOptions: <TData = Awaited<ReturnType<typeof listEvents>>, TError = ErrorType<unknown>>(params?: ListEventsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listEvents>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listEvents>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListEventsQueryResult = NonNullable<Awaited<ReturnType<typeof listEvents>>>;
export type ListEventsQueryError = ErrorType<unknown>;
/**
 * @summary List and filter events
 */
export declare function useListEvents<TData = Awaited<ReturnType<typeof listEvents>>, TError = ErrorType<unknown>>(params?: ListEventsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listEvents>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getCreateEventUrl: () => string;
/**
 * @summary Create a new event (organizer only)
 */
export declare const createEvent: (eventInput: EventInput, options?: RequestInit) => Promise<Event>;
export declare const getCreateEventMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createEvent>>, TError, {
        data: BodyType<EventInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createEvent>>, TError, {
    data: BodyType<EventInput>;
}, TContext>;
export type CreateEventMutationResult = NonNullable<Awaited<ReturnType<typeof createEvent>>>;
export type CreateEventMutationBody = BodyType<EventInput>;
export type CreateEventMutationError = ErrorType<unknown>;
/**
* @summary Create a new event (organizer only)
*/
export declare const useCreateEvent: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createEvent>>, TError, {
        data: BodyType<EventInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof createEvent>>, TError, {
    data: BodyType<EventInput>;
}, TContext>;
export declare const getGetRecommendedEventsUrl: () => string;
/**
 * @summary Get AI-recommended events for the current student
 */
export declare const getRecommendedEvents: (options?: RequestInit) => Promise<RecommendedEvent[]>;
export declare const getGetRecommendedEventsQueryKey: () => readonly ["/api/events/recommended"];
export declare const getGetRecommendedEventsQueryOptions: <TData = Awaited<ReturnType<typeof getRecommendedEvents>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getRecommendedEvents>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getRecommendedEvents>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetRecommendedEventsQueryResult = NonNullable<Awaited<ReturnType<typeof getRecommendedEvents>>>;
export type GetRecommendedEventsQueryError = ErrorType<unknown>;
/**
 * @summary Get AI-recommended events for the current student
 */
export declare function useGetRecommendedEvents<TData = Awaited<ReturnType<typeof getRecommendedEvents>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getRecommendedEvents>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGetEventStatsUrl: () => string;
/**
 * @summary Get aggregate event statistics (dashboard summary)
 */
export declare const getEventStats: (options?: RequestInit) => Promise<EventStats>;
export declare const getGetEventStatsQueryKey: () => readonly ["/api/events/stats"];
export declare const getGetEventStatsQueryOptions: <TData = Awaited<ReturnType<typeof getEventStats>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getEventStats>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getEventStats>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetEventStatsQueryResult = NonNullable<Awaited<ReturnType<typeof getEventStats>>>;
export type GetEventStatsQueryError = ErrorType<unknown>;
/**
 * @summary Get aggregate event statistics (dashboard summary)
 */
export declare function useGetEventStats<TData = Awaited<ReturnType<typeof getEventStats>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getEventStats>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGetEventUrl: (id: number) => string;
/**
 * @summary Get event details
 */
export declare const getEvent: (id: number, options?: RequestInit) => Promise<Event>;
export declare const getGetEventQueryKey: (id: number) => readonly [`/api/events/${number}`];
export declare const getGetEventQueryOptions: <TData = Awaited<ReturnType<typeof getEvent>>, TError = ErrorType<void>>(id: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getEvent>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getEvent>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetEventQueryResult = NonNullable<Awaited<ReturnType<typeof getEvent>>>;
export type GetEventQueryError = ErrorType<void>;
/**
 * @summary Get event details
 */
export declare function useGetEvent<TData = Awaited<ReturnType<typeof getEvent>>, TError = ErrorType<void>>(id: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getEvent>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getUpdateEventUrl: (id: number) => string;
/**
 * @summary Update event (organizer only)
 */
export declare const updateEvent: (id: number, eventUpdate: EventUpdate, options?: RequestInit) => Promise<Event>;
export declare const getUpdateEventMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateEvent>>, TError, {
        id: number;
        data: BodyType<EventUpdate>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateEvent>>, TError, {
    id: number;
    data: BodyType<EventUpdate>;
}, TContext>;
export type UpdateEventMutationResult = NonNullable<Awaited<ReturnType<typeof updateEvent>>>;
export type UpdateEventMutationBody = BodyType<EventUpdate>;
export type UpdateEventMutationError = ErrorType<unknown>;
/**
* @summary Update event (organizer only)
*/
export declare const useUpdateEvent: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateEvent>>, TError, {
        id: number;
        data: BodyType<EventUpdate>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof updateEvent>>, TError, {
    id: number;
    data: BodyType<EventUpdate>;
}, TContext>;
export declare const getDeleteEventUrl: (id: number) => string;
/**
 * @summary Delete event (organizer only)
 */
export declare const deleteEvent: (id: number, options?: RequestInit) => Promise<void>;
export declare const getDeleteEventMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteEvent>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof deleteEvent>>, TError, {
    id: number;
}, TContext>;
export type DeleteEventMutationResult = NonNullable<Awaited<ReturnType<typeof deleteEvent>>>;
export type DeleteEventMutationError = ErrorType<unknown>;
/**
* @summary Delete event (organizer only)
*/
export declare const useDeleteEvent: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteEvent>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof deleteEvent>>, TError, {
    id: number;
}, TContext>;
export declare const getGetEventRegistrationsUrl: (id: number) => string;
/**
 * @summary Get participants registered for an event (organizer)
 */
export declare const getEventRegistrations: (id: number, options?: RequestInit) => Promise<RegistrationWithUser[]>;
export declare const getGetEventRegistrationsQueryKey: (id: number) => readonly [`/api/events/${number}/registrations`];
export declare const getGetEventRegistrationsQueryOptions: <TData = Awaited<ReturnType<typeof getEventRegistrations>>, TError = ErrorType<unknown>>(id: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getEventRegistrations>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getEventRegistrations>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetEventRegistrationsQueryResult = NonNullable<Awaited<ReturnType<typeof getEventRegistrations>>>;
export type GetEventRegistrationsQueryError = ErrorType<unknown>;
/**
 * @summary Get participants registered for an event (organizer)
 */
export declare function useGetEventRegistrations<TData = Awaited<ReturnType<typeof getEventRegistrations>>, TError = ErrorType<unknown>>(id: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getEventRegistrations>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getCreateRegistrationUrl: () => string;
/**
 * @summary Register for an event
 */
export declare const createRegistration: (registrationInput: RegistrationInput, options?: RequestInit) => Promise<Registration>;
export declare const getCreateRegistrationMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createRegistration>>, TError, {
        data: BodyType<RegistrationInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createRegistration>>, TError, {
    data: BodyType<RegistrationInput>;
}, TContext>;
export type CreateRegistrationMutationResult = NonNullable<Awaited<ReturnType<typeof createRegistration>>>;
export type CreateRegistrationMutationBody = BodyType<RegistrationInput>;
export type CreateRegistrationMutationError = ErrorType<void>;
/**
* @summary Register for an event
*/
export declare const useCreateRegistration: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createRegistration>>, TError, {
        data: BodyType<RegistrationInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof createRegistration>>, TError, {
    data: BodyType<RegistrationInput>;
}, TContext>;
export declare const getGetMyRegistrationsUrl: () => string;
/**
 * @summary Get my registrations
 */
export declare const getMyRegistrations: (options?: RequestInit) => Promise<RegistrationWithEvent[]>;
export declare const getGetMyRegistrationsQueryKey: () => readonly ["/api/registrations/my"];
export declare const getGetMyRegistrationsQueryOptions: <TData = Awaited<ReturnType<typeof getMyRegistrations>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getMyRegistrations>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getMyRegistrations>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetMyRegistrationsQueryResult = NonNullable<Awaited<ReturnType<typeof getMyRegistrations>>>;
export type GetMyRegistrationsQueryError = ErrorType<unknown>;
/**
 * @summary Get my registrations
 */
export declare function useGetMyRegistrations<TData = Awaited<ReturnType<typeof getMyRegistrations>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getMyRegistrations>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getCancelRegistrationUrl: (id: number) => string;
/**
 * @summary Cancel a registration
 */
export declare const cancelRegistration: (id: number, options?: RequestInit) => Promise<Registration>;
export declare const getCancelRegistrationMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof cancelRegistration>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof cancelRegistration>>, TError, {
    id: number;
}, TContext>;
export type CancelRegistrationMutationResult = NonNullable<Awaited<ReturnType<typeof cancelRegistration>>>;
export type CancelRegistrationMutationError = ErrorType<unknown>;
/**
* @summary Cancel a registration
*/
export declare const useCancelRegistration: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof cancelRegistration>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof cancelRegistration>>, TError, {
    id: number;
}, TContext>;
export declare const getCheckInAttendanceUrl: (eventId: number) => string;
/**
 * @summary Check in a student for an event
 */
export declare const checkInAttendance: (eventId: number, attendanceInput: AttendanceInput, options?: RequestInit) => Promise<Attendance>;
export declare const getCheckInAttendanceMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof checkInAttendance>>, TError, {
        eventId: number;
        data: BodyType<AttendanceInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof checkInAttendance>>, TError, {
    eventId: number;
    data: BodyType<AttendanceInput>;
}, TContext>;
export type CheckInAttendanceMutationResult = NonNullable<Awaited<ReturnType<typeof checkInAttendance>>>;
export type CheckInAttendanceMutationBody = BodyType<AttendanceInput>;
export type CheckInAttendanceMutationError = ErrorType<unknown>;
/**
* @summary Check in a student for an event
*/
export declare const useCheckInAttendance: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof checkInAttendance>>, TError, {
        eventId: number;
        data: BodyType<AttendanceInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof checkInAttendance>>, TError, {
    eventId: number;
    data: BodyType<AttendanceInput>;
}, TContext>;
export declare const getGetAttendanceReportUrl: (eventId: number) => string;
/**
 * @summary Get attendance report for an event
 */
export declare const getAttendanceReport: (eventId: number, options?: RequestInit) => Promise<AttendanceReport>;
export declare const getGetAttendanceReportQueryKey: (eventId: number) => readonly [`/api/attendance/${number}/report`];
export declare const getGetAttendanceReportQueryOptions: <TData = Awaited<ReturnType<typeof getAttendanceReport>>, TError = ErrorType<unknown>>(eventId: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getAttendanceReport>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getAttendanceReport>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetAttendanceReportQueryResult = NonNullable<Awaited<ReturnType<typeof getAttendanceReport>>>;
export type GetAttendanceReportQueryError = ErrorType<unknown>;
/**
 * @summary Get attendance report for an event
 */
export declare function useGetAttendanceReport<TData = Awaited<ReturnType<typeof getAttendanceReport>>, TError = ErrorType<unknown>>(eventId: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getAttendanceReport>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getSubmitFeedbackUrl: () => string;
/**
 * @summary Submit feedback for an event
 */
export declare const submitFeedback: (feedbackInput: FeedbackInput, options?: RequestInit) => Promise<Feedback>;
export declare const getSubmitFeedbackMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof submitFeedback>>, TError, {
        data: BodyType<FeedbackInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof submitFeedback>>, TError, {
    data: BodyType<FeedbackInput>;
}, TContext>;
export type SubmitFeedbackMutationResult = NonNullable<Awaited<ReturnType<typeof submitFeedback>>>;
export type SubmitFeedbackMutationBody = BodyType<FeedbackInput>;
export type SubmitFeedbackMutationError = ErrorType<unknown>;
/**
* @summary Submit feedback for an event
*/
export declare const useSubmitFeedback: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof submitFeedback>>, TError, {
        data: BodyType<FeedbackInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof submitFeedback>>, TError, {
    data: BodyType<FeedbackInput>;
}, TContext>;
export declare const getGetEventFeedbackUrl: (eventId: number) => string;
/**
 * @summary Get feedback for an event
 */
export declare const getEventFeedback: (eventId: number, options?: RequestInit) => Promise<Feedback[]>;
export declare const getGetEventFeedbackQueryKey: (eventId: number) => readonly [`/api/feedback/event/${number}`];
export declare const getGetEventFeedbackQueryOptions: <TData = Awaited<ReturnType<typeof getEventFeedback>>, TError = ErrorType<unknown>>(eventId: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getEventFeedback>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getEventFeedback>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetEventFeedbackQueryResult = NonNullable<Awaited<ReturnType<typeof getEventFeedback>>>;
export type GetEventFeedbackQueryError = ErrorType<unknown>;
/**
 * @summary Get feedback for an event
 */
export declare function useGetEventFeedback<TData = Awaited<ReturnType<typeof getEventFeedback>>, TError = ErrorType<unknown>>(eventId: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getEventFeedback>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGetMyNotificationsUrl: () => string;
/**
 * @summary Get my notifications
 */
export declare const getMyNotifications: (options?: RequestInit) => Promise<Notification[]>;
export declare const getGetMyNotificationsQueryKey: () => readonly ["/api/notifications/my"];
export declare const getGetMyNotificationsQueryOptions: <TData = Awaited<ReturnType<typeof getMyNotifications>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getMyNotifications>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getMyNotifications>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetMyNotificationsQueryResult = NonNullable<Awaited<ReturnType<typeof getMyNotifications>>>;
export type GetMyNotificationsQueryError = ErrorType<unknown>;
/**
 * @summary Get my notifications
 */
export declare function useGetMyNotifications<TData = Awaited<ReturnType<typeof getMyNotifications>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getMyNotifications>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getMarkNotificationReadUrl: (id: number) => string;
/**
 * @summary Mark notification as read
 */
export declare const markNotificationRead: (id: number, options?: RequestInit) => Promise<Notification>;
export declare const getMarkNotificationReadMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof markNotificationRead>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof markNotificationRead>>, TError, {
    id: number;
}, TContext>;
export type MarkNotificationReadMutationResult = NonNullable<Awaited<ReturnType<typeof markNotificationRead>>>;
export type MarkNotificationReadMutationError = ErrorType<unknown>;
/**
* @summary Mark notification as read
*/
export declare const useMarkNotificationRead: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof markNotificationRead>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof markNotificationRead>>, TError, {
    id: number;
}, TContext>;
export declare const getSendEventNotificationUrl: (eventId: number) => string;
/**
 * @summary Send notification to all event registrants (organizer)
 */
export declare const sendEventNotification: (eventId: number, notificationInput: NotificationInput, options?: RequestInit) => Promise<NotificationSendResult>;
export declare const getSendEventNotificationMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof sendEventNotification>>, TError, {
        eventId: number;
        data: BodyType<NotificationInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof sendEventNotification>>, TError, {
    eventId: number;
    data: BodyType<NotificationInput>;
}, TContext>;
export type SendEventNotificationMutationResult = NonNullable<Awaited<ReturnType<typeof sendEventNotification>>>;
export type SendEventNotificationMutationBody = BodyType<NotificationInput>;
export type SendEventNotificationMutationError = ErrorType<unknown>;
/**
* @summary Send notification to all event registrants (organizer)
*/
export declare const useSendEventNotification: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof sendEventNotification>>, TError, {
        eventId: number;
        data: BodyType<NotificationInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof sendEventNotification>>, TError, {
    eventId: number;
    data: BodyType<NotificationInput>;
}, TContext>;
export declare const getGetOrganizerAnalyticsUrl: () => string;
/**
 * @summary Get organizer dashboard analytics
 */
export declare const getOrganizerAnalytics: (options?: RequestInit) => Promise<OrganizerAnalytics>;
export declare const getGetOrganizerAnalyticsQueryKey: () => readonly ["/api/analytics/organizer"];
export declare const getGetOrganizerAnalyticsQueryOptions: <TData = Awaited<ReturnType<typeof getOrganizerAnalytics>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getOrganizerAnalytics>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getOrganizerAnalytics>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetOrganizerAnalyticsQueryResult = NonNullable<Awaited<ReturnType<typeof getOrganizerAnalytics>>>;
export type GetOrganizerAnalyticsQueryError = ErrorType<unknown>;
/**
 * @summary Get organizer dashboard analytics
 */
export declare function useGetOrganizerAnalytics<TData = Awaited<ReturnType<typeof getOrganizerAnalytics>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getOrganizerAnalytics>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGetAdminAnalyticsUrl: () => string;
/**
 * @summary Get university admin analytics
 */
export declare const getAdminAnalytics: (options?: RequestInit) => Promise<AdminAnalytics>;
export declare const getGetAdminAnalyticsQueryKey: () => readonly ["/api/analytics/admin"];
export declare const getGetAdminAnalyticsQueryOptions: <TData = Awaited<ReturnType<typeof getAdminAnalytics>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getAdminAnalytics>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getAdminAnalytics>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetAdminAnalyticsQueryResult = NonNullable<Awaited<ReturnType<typeof getAdminAnalytics>>>;
export type GetAdminAnalyticsQueryError = ErrorType<unknown>;
/**
 * @summary Get university admin analytics
 */
export declare function useGetAdminAnalytics<TData = Awaited<ReturnType<typeof getAdminAnalytics>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getAdminAnalytics>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGetStudentAnalyticsUrl: () => string;
/**
 * @summary Get student's own participation analytics
 */
export declare const getStudentAnalytics: (options?: RequestInit) => Promise<StudentAnalytics>;
export declare const getGetStudentAnalyticsQueryKey: () => readonly ["/api/analytics/student"];
export declare const getGetStudentAnalyticsQueryOptions: <TData = Awaited<ReturnType<typeof getStudentAnalytics>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getStudentAnalytics>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getStudentAnalytics>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetStudentAnalyticsQueryResult = NonNullable<Awaited<ReturnType<typeof getStudentAnalytics>>>;
export type GetStudentAnalyticsQueryError = ErrorType<unknown>;
/**
 * @summary Get student's own participation analytics
 */
export declare function useGetStudentAnalytics<TData = Awaited<ReturnType<typeof getStudentAnalytics>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getStudentAnalytics>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGenerateEventPlanUrl: () => string;
/**
 * @summary Generate an AI event plan
 */
export declare const generateEventPlan: (eventPlanRequest: EventPlanRequest, options?: RequestInit) => Promise<EventPlan>;
export declare const getGenerateEventPlanMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof generateEventPlan>>, TError, {
        data: BodyType<EventPlanRequest>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof generateEventPlan>>, TError, {
    data: BodyType<EventPlanRequest>;
}, TContext>;
export type GenerateEventPlanMutationResult = NonNullable<Awaited<ReturnType<typeof generateEventPlan>>>;
export type GenerateEventPlanMutationBody = BodyType<EventPlanRequest>;
export type GenerateEventPlanMutationError = ErrorType<unknown>;
/**
* @summary Generate an AI event plan
*/
export declare const useGenerateEventPlan: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof generateEventPlan>>, TError, {
        data: BodyType<EventPlanRequest>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof generateEventPlan>>, TError, {
    data: BodyType<EventPlanRequest>;
}, TContext>;
export declare const getGetLearningPathUrl: () => string;
/**
 * @summary Get AI-suggested learning path for the current student
 */
export declare const getLearningPath: (options?: RequestInit) => Promise<LearningPath>;
export declare const getGetLearningPathQueryKey: () => readonly ["/api/ai/learning-path"];
export declare const getGetLearningPathQueryOptions: <TData = Awaited<ReturnType<typeof getLearningPath>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getLearningPath>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getLearningPath>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetLearningPathQueryResult = NonNullable<Awaited<ReturnType<typeof getLearningPath>>>;
export type GetLearningPathQueryError = ErrorType<unknown>;
/**
 * @summary Get AI-suggested learning path for the current student
 */
export declare function useGetLearningPath<TData = Awaited<ReturnType<typeof getLearningPath>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getLearningPath>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export {};
//# sourceMappingURL=api.d.ts.map