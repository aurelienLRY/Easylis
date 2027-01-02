"use server";
/**
 * Agrégation serveur des sessions avec activité, spot et réservations.
 * Utilisée par le dashboard pour éviter plusieurs allers-retours client.
 */
/* Models */
import {
  Activity,
  CustomerSession,
  Spot,
  Session,
} from "@/libs/database";
import {
  attachSessionHandlers,
  ensureInterventionMigration,
} from "@/libs/interventions/tracking";

/*Types*/
import {
  IActivity,
  ISpot,
  ICustomerSession,
  ISession,
  ISessionWithDetails,
} from "@/types";

/**
 * Agrège une session avec son activité, son spot et ses réservations.
 * @param sessionId - Identifiant de la session
 */
export const GET_SERVER_SESSION_WITH_DETAILS = async (
  sessionId: string
): Promise<ISessionWithDetails> => {
  await ensureInterventionMigration();
  const session = (await Session.findById(sessionId)) as ISession;
  const activity = (await Activity.findById(session.activity)) as IActivity;
  const spot = (await Spot.findById(session.spot)) as ISpot;
  const customerSession = (await CustomerSession.find({
    sessionId: session._id,
  })) as ICustomerSession[];

  // trier les customer par status mettre en premier les customer qui ont un status "validé"
  const customerSessionFiltered = customerSession.sort((a, b) => {
    return a.status === "Validated" ? -1 : 1;
  });

  const sessionWithDetails = {
    ...(session as any).toObject(),
    activity: activity && activity,
    spot: spot && spot,
    customerSessions: customerSessionFiltered && customerSessionFiltered,
  } as ISessionWithDetails;
  return attachSessionHandlers(sessionWithDetails);
};

/**
 * Agrège toutes les sessions avec leurs détails.
 */
export const GET_SERVER_SESSIONS_WITH_DETAILS = async (): Promise<
  ISessionWithDetails[]
> => {
  const sessions = (await Session.find()) as ISession[];
  const sessionsWithDetails = await Promise.all(
    sessions.map((session) => GET_SERVER_SESSION_WITH_DETAILS(session._id))
  );
  return sessionsWithDetails;
};
