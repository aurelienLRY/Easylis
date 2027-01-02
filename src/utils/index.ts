export { cn } from "@/utils/cn";
export { crypto } from "@/utils/crypto.utils";
export { decryptValue, encryptValue, hashEmail } from "@/utils/cryptoSafe";
export { getNestedValue } from "@/utils/customLoadash.utils";
export {
  customerIsCancelled,
  customerIsWaiting,
  customerWaitingCount,
  getCustomerStatusDisplay,
  typeOfReservation,
  countAllWaitingCustomers,
} from "@/utils/customer.utils";

export {
  formatDate,
  formatDateTime,
  getMonthString,
  getMonthValue,
  getYearString,
  formatDateToLocaleDateString,
} from "@/utils/date.utils";

export {
  calculateSessionIncome,
  calculateSessionIncomeByMonth,
  calculateSessionsIncome,
} from "@/utils/price.utils";

export { SearchInObject } from "@/utils/search.utils";

export {
  calculateInscrit,
  calculateNumberOfSessions,
  classifyActivities,
  classifySpots,
  filterSessionsForDashboard,
  getSessionByStatus,
} from "@/utils/session.utils";

export {
  STATS_METRIC_COLORS,
  YEAR_COMPARE_STYLES,
  buildMonthlyComparisonSeries,
  buildSpotYearComparison,
  buildYearlyComparisonSeries,
  calculateChartSessionMetrics,
  isStatsSession,
  shiftDateByYears,
  sumStatsChartPoints,
  type SpotComparePoint,
  type StatsChartPoint,
  type YearCompareFlags,
} from "@/utils/statsCompare.utils";

export { capitalizeFirstLetter } from "@/utils/typo.utils";

export { checkAvatarExists, uploadAvatarAction } from "@/utils/avatar.utils";
export {
  buildHandlerInitials,
  buildUserHandler,
  buildWebsiteHandler,
  hasCustomAvatar,
  inferHandledBySource,
  resolveHandlerAvatar,
} from "@/utils/handler.utils";
export {
  CURRENT_TUTORIAL_ID,
  TUTORIAL_OPEN_MENU_EVENT,
  TUTORIAL_REPLAY_EVENT,
  dispatchTourMenu,
  dispatchTourReplay,
  getTutorialSteps,
  hasCompletedTutorial,
  markTutorialCompleted,
} from "@/utils/tutorial.utils";
export {
  buildPendingBookingNotification,
  canReceiveStaffNotifications,
  isValidPushSubscription,
} from "@/utils/notification.utils";

export { getMockData } from "@/utils/mock.utils";
