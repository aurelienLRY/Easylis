import {
  Activity,
  AppSettings,
  CustomerSession,
  EmailLog,
  EmailTemplate,
  EventCalendar,
  GdprAuditLog,
  GdprRequest,
  InterventionLog,
  Role,
  Session,
  SessionPhoto,
  Spot,
  User,
  connectDBOnce,
} from "@/libs/database";
import { serializeMongoValue } from "@/libs/backup/serialize";

function withoutSecrets(user: Record<string, unknown>) {
  const copy = { ...user };
  delete copy.password;
  delete copy.tokenCalendar;
  delete copy.tokenRefreshCalendar;
  return copy;
}

/**
 * Export lisible des données d'exploitation, avec les champs personnels déchiffrés.
 * Les mots de passe et jetons Google ne sont pas inclus.
 */
export async function buildReadableExport() {
  await connectDBOnce();

  const [
    settings,
    roles,
    users,
    activities,
    spots,
    sessions,
    bookings,
    emailLogs,
    emailTemplates,
    events,
    photos,
    gdprRequests,
    gdprAudit,
    interventions,
  ] = await Promise.all([
    AppSettings.find(),
    Role.find(),
    User.find(),
    Activity.find(),
    Spot.find(),
    Session.find(),
    CustomerSession.find(),
    EmailLog.find(),
    EmailTemplate.find(),
    EventCalendar.find(),
    SessionPhoto.find(),
    GdprRequest.find(),
    GdprAuditLog.find(),
    InterventionLog.find(),
  ]);

  return serializeMongoValue({
    exportedAt: new Date().toISOString(),
    settings: settings.map((item) => item.toObject()),
    roles: roles.map((item) => item.toObject()),
    users: users.map((user) =>
      withoutSecrets(user.toObject() as Record<string, unknown>)
    ),
    activities: activities.map((item) => item.toObject()),
    spots: spots.map((item) => item.toObject()),
    sessions: sessions.map((item) => item.toObject()),
    bookings: bookings.map((item) => item.toObject()),
    emailLogs: emailLogs.map((item) => item.toObject()),
    emailTemplates: emailTemplates.map((item) => item.toObject()),
    events: events.map((item) => item.toObject()),
    photos: photos.map((item) => item.toObject()),
    gdprRequests: gdprRequests.map((item) => item.toObject()),
    gdprAudit: gdprAudit.map((item) => item.toObject()),
    interventions: interventions.map((item) => item.toObject()),
  });
}
