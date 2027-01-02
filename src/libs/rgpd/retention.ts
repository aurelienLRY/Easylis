import { CustomerSession, EmailLog, GdprRequest, connectDBOnce } from "@/libs/database";
import {
  BOOKING_PII_RETENTION_YEARS,
  EMAIL_LOG_RETENTION_MONTHS,
  GDPR_REQUEST_RETENTION_YEARS,
} from "@/libs/rgpd/constants";
import { anonymizeCustomerSession } from "@/libs/rgpd/subjectRights";
import { writeGdprAudit } from "@/libs/rgpd/audit";
import type { ICustomerSession } from "@/types";

/**
 * Calcule une date limite en retirant un nombre d'années.
 */
export function yearsAgo(years: number, from: Date = new Date()): Date {
  const date = new Date(from);
  date.setFullYear(date.getFullYear() - years);
  return date;
}

/**
 * Calcule une date limite en retirant un nombre de mois.
 */
export function monthsAgo(months: number, from: Date = new Date()): Date {
  const date = new Date(from);
  date.setMonth(date.getMonth() - months);
  return date;
}

/**
 * Applique les durées de conservation : anonymisation, purge des journaux, purge des demandes closes.
 */
export async function runRetentionPolicy(actorId?: string | null) {
  await connectDBOnce();

  const bookingLimit = yearsAgo(BOOKING_PII_RETENTION_YEARS);
  const bookings = (await CustomerSession.find({
    anonymizedAt: null,
    date: { $lte: bookingLimit },
  })) as ICustomerSession[];

  for (const booking of bookings) {
    await anonymizeCustomerSession(booking);
  }

  const emailLimit = monthsAgo(EMAIL_LOG_RETENTION_MONTHS);
  const emailResult = await EmailLog.deleteMany({ sentAt: { $lte: emailLimit } });

  const requestLimit = yearsAgo(GDPR_REQUEST_RETENTION_YEARS);
  const requestResult = await GdprRequest.deleteMany({
    status: { $in: ["completed", "refused"] },
    processedAt: { $lte: requestLimit },
  });

  const summary = {
    bookingsAnonymized: bookings.length,
    emailLogsDeleted: emailResult.deletedCount ?? 0,
    gdprRequestsDeleted: requestResult.deletedCount ?? 0,
  };

  await writeGdprAudit({
    action: "retention.run",
    actorId,
    details: JSON.stringify(summary),
  });

  return summary;
}
