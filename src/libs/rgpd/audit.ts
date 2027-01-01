import { connectDBOnce, GdprAuditLog } from "@/libs/database";
import { hashEmail } from "@/utils/cryptoSafe";

/**
 * Enregistre une action RGPD dans le journal d'audit.
 */
export async function writeGdprAudit(params: {
  action: string;
  actorId?: string | null;
  subjectEmail?: string | null;
  details?: string | null;
}) {
  await connectDBOnce();
  await GdprAuditLog.create({
    action: params.action,
    actorId: params.actorId ?? null,
    subjectEmailHash: params.subjectEmail ? hashEmail(params.subjectEmail) : null,
    details: params.details ?? null,
  });
}
