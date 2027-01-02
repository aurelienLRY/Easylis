import {
  CustomerSession,
  EmailLog,
  GdprRequest,
  User,
  connectDBOnce,
} from "@/libs/database";
import { decryptEmailLog } from "@/libs/database/models/EmailLog.model";
import { hashEmail } from "@/utils/cryptoSafe";
import { writeGdprAudit } from "@/libs/rgpd/audit";
import type { ICustomerSession } from "@/types";

/**
 * Normalise un email pour les comparaisons.
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Retrouve toutes les réservations d'une personne à partir de son email.
 * Les emails clients sont chiffrés : le filtre se fait après lecture.
 */
export async function findCustomerSessionsByEmail(
  email: string
): Promise<ICustomerSession[]> {
  await connectDBOnce();
  const target = normalizeEmail(email);
  const sessions = (await CustomerSession.find()) as ICustomerSession[];
  return sessions.filter(
    (session) => normalizeEmail(session.email || "") === target
  );
}

/**
 * Constitue le dossier d'accès / portabilité d'une personne.
 */
export async function exportSubjectData(email: string) {
  await connectDBOnce();
  const normalized = normalizeEmail(email);
  const bookings = await findCustomerSessionsByEmail(normalized);
  const emailLogs = await EmailLog.find({ recipientHash: hashEmail(normalized) });
  if (!emailLogs.length) {
    const allLogs = await EmailLog.find();
    emailLogs.push(
      ...allLogs.filter(
        (log) => normalizeEmail(log.recipient || "") === normalized
      )
    );
  } else {
    await Promise.all(emailLogs.map((log) => decryptEmailLog(log)));
  }

  const requests = await GdprRequest.find({ emailHash: hashEmail(normalized) });
  const staffUser = await User.findOne({ email: normalized });

  return {
    exportedAt: new Date().toISOString(),
    email: normalized,
    bookings,
    emailLogs: emailLogs.map((log) => ({
      recipient: log.recipient,
      subject: log.subject,
      status: log.status,
      scenario: log.scenario,
      sentAt: log.sentAt,
    })),
    gdprRequests: requests,
    staffAccount: staffUser
      ? {
          email: staffUser.email,
          username: staffUser.username,
          firstName: staffUser.firstName,
          lastName: staffUser.lastName,
          phone: staffUser.phone,
        }
      : null,
  };
}

/**
 * Anonymise les données d'identification d'une réservation en conservant les montants.
 */
export async function anonymizeCustomerSession(session: ICustomerSession) {
  await CustomerSession.findByIdAndUpdate(session._id, {
    last_name: "Anonymise",
    first_names: "Anonymise",
    email: `anonymise-${session._id}@invalid.local`,
    phone: "0000000000",
    people_list: (session.people_list || []).map((person) => ({
      ...person,
      size: "-",
      weight: "-",
    })),
    anonymizedAt: new Date(),
  });
}

/**
 * Efface ou anonymise les données d'une personne.
 * Les montants de réservation sont conservés pour la comptabilité.
 */
export async function eraseSubjectData(email: string, actorId?: string | null) {
  const bookings = await findCustomerSessionsByEmail(email);
  for (const booking of bookings) {
    if (!booking.anonymizedAt) {
      await anonymizeCustomerSession(booking);
    }
  }

  const logs = await EmailLog.find({ recipientHash: hashEmail(email) });
  for (const log of logs) {
    await EmailLog.findByIdAndUpdate(log._id, {
      recipient: "anonymise@invalid.local",
      subject: "contenu supprimé",
      content: "contenu supprimé",
    });
  }

  await writeGdprAudit({
    action: "subject.erasure",
    actorId,
    subjectEmail: email,
    details: `${bookings.length} réservation(s) anonymisée(s)`,
  });

  return { bookingsAnonymized: bookings.length, emailLogsAnonymized: logs.length };
}
