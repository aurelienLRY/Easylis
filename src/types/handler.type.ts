/**
 * Pastille affichée sur une session ou une réservation.
 * `website` désigne une demande arrivée par le site marchand.
 */
export type IHandlerBadge = {
  source: "user" | "website";
  displayName: string;
  initials: string;
  avatarUrl: string | null;
  logoUrl: string | null;
};

export type InterventionTargetType = "session" | "booking";

export type InterventionAction =
  | "created"
  | "updated"
  | "validated"
  | "canceled"
  | "archived"
  | "deleted";

export type HandledBySource = "user" | "website";
