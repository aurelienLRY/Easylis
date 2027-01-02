import type { StaffPushPayload } from "@/types/notification.type";

const STAFF_NOTIFICATION_ROLES = new Set(["GERANT", "SALARIE"]);
const EXCLUDED_NOTIFICATION_ROLES = new Set([
  "SUPER_ADMIN",
  "SUPERADMIN",
  "DEVELOPPEUR",
  "DEVELOPER",
]);

/**
 * Indique si le compte doit recevoir les notifications métier.
 * Le super admin / développeur est exclu : ce n'est pas un compte d'exploitation.
 */
export function canReceiveStaffNotifications(
  roleCode?: string | null
): boolean {
  if (!roleCode) return false;
  const normalized = roleCode.trim().toUpperCase();
  if (EXCLUDED_NOTIFICATION_ROLES.has(normalized)) return false;
  return STAFF_NOTIFICATION_ROLES.has(normalized);
}

/**
 * Construit la notification d'une réservation web en attente.
 * Le texte reste général : n'importe quel membre présent peut la traiter.
 */
export function buildPendingBookingNotification(): StaffPushPayload {
  return {
    title: "Réservation en attente",
    body: "Une demande du site web attend une validation.",
    url: "/dashboard/booking",
    tag: "pending-website-booking",
  };
}

/**
 * Vérifie qu'un abonnement navigateur contient les clés Web Push.
 */
export function isValidPushSubscription(input: unknown): input is {
  endpoint: string;
  keys: { p256dh: string; auth: string };
} {
  if (!input || typeof input !== "object") return false;
  const value = input as {
    endpoint?: unknown;
    keys?: { p256dh?: unknown; auth?: unknown };
  };
  return (
    typeof value.endpoint === "string" &&
    value.endpoint.startsWith("https://") &&
    typeof value.keys?.p256dh === "string" &&
    value.keys.p256dh.length > 0 &&
    typeof value.keys?.auth === "string" &&
    value.keys.auth.length > 0
  );
}
