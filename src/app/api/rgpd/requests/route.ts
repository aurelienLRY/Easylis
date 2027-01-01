import { NextRequest, NextResponse } from "next/server";
import { connectDBOnce, GdprRequest } from "@/libs/database";
import { getStaffSession } from "@/libs/rgpd/auth";
import { GDPR_REQUEST_STATUSES, type GdprRequestStatus } from "@/libs/rgpd/constants";
import { writeGdprAudit } from "@/libs/rgpd/audit";

/**
 * Liste les demandes RGPD pour le suivi back-office.
 */
export async function GET() {
  const session = await getStaffSession();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  await connectDBOnce();
  const requests = await GdprRequest.find().sort({ createdAt: -1 });
  return NextResponse.json({ success: true, data: requests });
}

/**
 * Met à jour le statut d'une demande RGPD.
 */
export async function PATCH(request: NextRequest) {
  const session = await getStaffSession();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  const body = await request.json();
  const id = String(body.id || "");
  const status = String(body.status || "") as GdprRequestStatus;
  const resolutionNote = body.resolutionNote ? String(body.resolutionNote) : null;

  if (!id || !GDPR_REQUEST_STATUSES.includes(status)) {
    return NextResponse.json({ success: false, error: "Requête invalide" }, { status: 400 });
  }

  await connectDBOnce();
  const updated = await GdprRequest.findByIdAndUpdate(
    id,
    {
      status,
      resolutionNote,
      processedAt: status === "completed" || status === "refused" ? new Date() : null,
      processedBy: session.user.id,
    },
    { returnDocument: "after" }
  );

  await writeGdprAudit({
    action: "request.updated",
    actorId: session.user.id,
    details: `${id}:${status}`,
  });

  return NextResponse.json({ success: true, data: updated });
}
