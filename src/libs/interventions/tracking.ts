import { connectDBOnce, CustomerSession, Session, User } from "@/libs/database";
import { InterventionLog } from "@/libs/database/models/InterventionLog.model";
import { getStaffUser } from "@/libs/rgpd/auth";
import { getPublicBranding } from "@/libs/settings/appSettings";
import {
  buildUserHandler,
  buildWebsiteHandler,
  inferHandledBySource,
} from "@/utils/handler.utils";
import type { ICustomerSession, ISessionWithDetails } from "@/types";
import type {
  HandledBySource,
  IHandlerBadge,
  InterventionAction,
  InterventionTargetType,
} from "@/types/handler.type";

type HandlerFields = {
  handledByUserId?: string | null;
  handledBySource?: HandledBySource | null;
  typeOfReservation?: string;
};

/**
 * Convertit un document Mongoose en objet simple avant d'y ajouter la pastille.
 */
function toPlainRecord<T>(record: T): T {
  if (
    record &&
    typeof record === "object" &&
    typeof (record as unknown as { toObject?: unknown }).toObject === "function"
  ) {
    return (record as unknown as { toObject: () => T }).toObject();
  }
  return record;
}

export { inferHandledBySource };

/**
 * Enregistre une intervention et met à jour le responsable affiché.
 * Un autre membre peut ensuite intervenir : le suivi n'est pas un verrou.
 */
export async function recordIntervention(input: {
  targetType: InterventionTargetType;
  targetId: string;
  sessionId: string;
  action: InterventionAction;
  actorType: HandledBySource;
  actorUserId?: string | null;
}): Promise<void> {
  await connectDBOnce();
  await InterventionLog.create({
    targetType: input.targetType,
    targetId: input.targetId,
    sessionId: input.sessionId,
    action: input.action,
    actorType: input.actorType,
    actorUserId: input.actorUserId || null,
  });

  const handledBy = {
    handledBySource: input.actorType,
    handledByUserId:
      input.actorType === "user" ? input.actorUserId || null : null,
  };

  if (input.targetType === "session") {
    await Session.findByIdAndUpdate(input.targetId, handledBy);
    return;
  }

  await CustomerSession.findByIdAndUpdate(input.targetId, handledBy);
}

/**
 * Enregistre l'intervention du compte connecté, si une session staff existe.
 */
export async function recordStaffIntervention(input: {
  targetType: InterventionTargetType;
  targetId: string;
  sessionId: string;
  action: InterventionAction;
}): Promise<void> {
  const staff = await getStaffUser();
  if (!staff?._id) {
    return;
  }

  await recordIntervention({
    ...input,
    actorType: "user",
    actorUserId: String(staff._id),
  });
}

/**
 * Enregistre une demande arrivée par le site marchand.
 */
export async function recordWebsiteIntervention(input: {
  targetType: InterventionTargetType;
  targetId: string;
  sessionId: string;
  action: InterventionAction;
}): Promise<void> {
  await recordIntervention({
    ...input,
    actorType: "website",
    actorUserId: null,
  });
}

/**
 * Construit la pastille à partir des champs stockés.
 */
export async function resolveHandlerBadge(
  record: HandlerFields,
  logoUrl?: string | null
): Promise<IHandlerBadge | null> {
  const source = inferHandledBySource(record);
  if (!source) {
    return null;
  }

  if (source === "website") {
    const brandingLogo =
      logoUrl === undefined
        ? (await getPublicBranding().catch(() => null))?.logoUrl
        : logoUrl;
    return buildWebsiteHandler(brandingLogo);
  }

  if (!record.handledByUserId) {
    return null;
  }

  const user = await User.findById(record.handledByUserId);
  if (!user) {
    return null;
  }

  return buildUserHandler({
    firstName: user.firstName,
    lastName: user.lastName,
    avatar: user.avatar,
  });
}

/**
 * Ajoute la pastille responsable sur une réservation.
 */
export async function attachBookingHandler<T extends ICustomerSession>(
  booking: T,
  logoUrl?: string | null
): Promise<T> {
  const plainBooking = toPlainRecord(booking);
  const handler = await resolveHandlerBadge(plainBooking, logoUrl);
  return { ...plainBooking, handler };
}

/**
 * Ajoute les pastilles responsable sur une session et ses réservations.
 */
export async function attachSessionHandlers(
  session: ISessionWithDetails
): Promise<ISessionWithDetails> {
  const branding = await getPublicBranding().catch(() => null);
  const logoUrl = branding?.logoUrl || "/img/Easylis.png";
  const customerSessions = await Promise.all(
    (session.customerSessions || []).map((booking) =>
      attachBookingHandler(booking, logoUrl)
    )
  );

  return {
    ...session,
    handler: await resolveHandlerBadge(
      {
        handledByUserId: session.handledByUserId,
        handledBySource: session.handledBySource,
      },
      logoUrl
    ),
    customerSessions,
  };
}

/**
 * Migration idempotente : champs de suivi, index, et reprise des réservations web.
 */
export async function migrateInterventionTracking(): Promise<{
  bookingsUpdated: number;
  sessionsUpdated: number;
}> {
  await connectDBOnce();
  await InterventionLog.createIndexes();

  const bookingResult = await CustomerSession.updateMany(
    {
      typeOfReservation: "ByWeb",
      $or: [
        { handledBySource: { $exists: false } },
        { handledBySource: null },
      ],
    },
    { $set: { handledBySource: "website", handledByUserId: null } }
  );

  const webSessionIds = await CustomerSession.distinct("sessionId", {
    typeOfReservation: "ByWeb",
  });

  const sessionResult = await Session.updateMany(
    {
      _id: { $in: webSessionIds },
      $or: [
        { handledBySource: { $exists: false } },
        { handledBySource: null },
      ],
    },
    { $set: { handledBySource: "website", handledByUserId: null } }
  );

  return {
    bookingsUpdated: bookingResult.modifiedCount,
    sessionsUpdated: sessionResult.modifiedCount,
  };
}

let migrationPromise: Promise<void> | null = null;

/**
 * Lance la migration une seule fois par processus.
 */
export async function ensureInterventionMigration(): Promise<void> {
  if (!migrationPromise) {
    migrationPromise = migrateInterventionTracking()
      .then(() => undefined)
      .catch((error) => {
        migrationPromise = null;
        console.error("Migration du suivi d'interventions impossible:", error);
      });
  }
  await migrationPromise;
}
