import { resolveAvatarSrc } from "@/utils/avatarUrl";
import type { HandledBySource, IHandlerBadge } from "@/types/handler.type";

const DEFAULT_AVATAR_MARKERS = [
  "/img/default-avatar.webp",
  "default-avatar.webp",
];

/**
 * Construit les initiales affichées quand aucune photo n'est disponible.
 */
export function buildHandlerInitials(
  firstName?: string | null,
  lastName?: string | null,
  fallback = "?"
): string {
  const first = String(firstName || "").trim();
  const last = String(lastName || "").trim();
  const initials = `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
  return initials || fallback;
}

/**
 * Indique si l'avatar est une vraie photo, et non l'image par défaut.
 */
export function hasCustomAvatar(avatar?: string | null): boolean {
  if (!avatar) return false;
  const value = avatar.trim();
  if (!value) return false;
  return !DEFAULT_AVATAR_MARKERS.some((marker) => value.includes(marker));
}

/**
 * Prépare l'URL d'avatar uniquement lorsqu'une photo a été déposée.
 */
export function resolveHandlerAvatar(avatar?: string | null): string | null {
  if (!hasCustomAvatar(avatar)) {
    return null;
  }
  return resolveAvatarSrc(avatar);
}

/**
 * Déduit la source d'une ancienne réservation encore sans suivi.
 */
export function inferHandledBySource(record: {
  handledBySource?: HandledBySource | string | null;
  typeOfReservation?: string;
}): HandledBySource | null {
  if (record.handledBySource === "user" || record.handledBySource === "website") {
    return record.handledBySource;
  }
  if (record.typeOfReservation === "ByWeb") {
    return "website";
  }
  return null;
}

/**
 * Pastille du site marchand, avec le logo de la société.
 */
export function buildWebsiteHandler(logoUrl?: string | null): IHandlerBadge {
  return {
    source: "website",
    displayName: "Site web",
    initials: "SW",
    avatarUrl: null,
    logoUrl: logoUrl || "/img/Easylis.png",
  };
}

/**
 * Pastille d'un membre de l'équipe.
 */
export function buildUserHandler(input: {
  firstName?: string | null;
  lastName?: string | null;
  avatar?: string | null;
}): IHandlerBadge {
  const displayName = [input.firstName, input.lastName]
    .map((part) => String(part || "").trim())
    .filter(Boolean)
    .join(" ");

  return {
    source: "user",
    displayName: displayName || "Équipe",
    initials: buildHandlerInitials(input.firstName, input.lastName),
    avatarUrl: resolveHandlerAvatar(input.avatar),
    logoUrl: null,
  };
}
