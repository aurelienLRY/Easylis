/**
 * Constantes RGPD de l'application.
 * Les durées sont des choix d'exploitation documentés, à ajuster avec le conseil juridique.
 */
export const PRIVACY_POLICY_VERSION = "2027-01-01";

/** Délai légal de réponse à une demande d'exercice de droits. */
export const GDPR_RESPONSE_DAYS = 30;

/** Conservation des données d'identification d'une réservation après la date de session. */
export const BOOKING_PII_RETENTION_YEARS = 3;

/** Conservation des journaux d'emails. */
export const EMAIL_LOG_RETENTION_MONTHS = 12;

/** Conservation des demandes RGPD clôturées. */
export const GDPR_REQUEST_RETENTION_YEARS = 3;

export const GDPR_REQUEST_TYPES = [
  "access",
  "rectification",
  "erasure",
  "portability",
  "opposition",
] as const;

export type GdprRequestType = (typeof GDPR_REQUEST_TYPES)[number];

export const GDPR_REQUEST_STATUSES = [
  "pending",
  "in_progress",
  "completed",
  "refused",
] as const;

export type GdprRequestStatus = (typeof GDPR_REQUEST_STATUSES)[number];
