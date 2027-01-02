export type { ISession } from "@/types/session.type";
export type { IUser } from "@/types/user.type";
export type { IActivity } from "@/types/activity.type";
export type { ISpot } from "@/types/spot.type";
export type { ICustomerSession } from "@/types/customerSession.type";
export type {
  ISessionWithDetails,
  ISessionsWithDetails,
} from "@/types/sessionWithDetails.type";

export type {
  ICallback,
  ICallbackForSessions,
  ICallbackForSession,
  ICallbackForSessionWithDetails,
  ICallbackForActivities,
  ICallbackForActivity,
  ICallbackForSpot,
  ICallbackForSpots,
  ICallbackForCustomerSessions,
  ICallbackForCustomerSession,
  ICallbackForSessionWithDetailsArray,
  ICallbackForEmailTemplate,
  ICallbackForEmailTemplates,
  ICallbackForUser,
  ICallbackForCredentials,
  ICallbackForEvent,
} from "@/types/callback.action.type";
export type { IEmailTemplate } from "@/types/emailTemplate.type";
export type { ISessionPhoto } from "@/types/sessionPhoto.type";
export type {
  IHandlerBadge,
  InterventionAction,
  InterventionTargetType,
  HandledBySource,
} from "@/types/handler.type";
export type { TutorialRole, TutorialStep, TutorialStatus } from "@/types/tutorial.type";
export type { IPushSubscription, StaffPushPayload } from "@/types/notification.type";
export type {
  ICalendarTokenInfo,
  ICalendarEvent,
  IEventModel,
  ICredentials,
} from "@/types/calendar.type";

export interface PriceType {
  standard: number;
  reduced: number;
  ACM: number;
}
