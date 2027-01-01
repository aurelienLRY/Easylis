import { NextRequest, NextResponse } from "next/server";
import { getStaffSession } from "@/libs/rgpd/auth";
import { exportSubjectData } from "@/libs/rgpd/subjectRights";
import { writeGdprAudit } from "@/libs/rgpd/audit";

/**
 * Exporte le dossier d'une personne pour le droit d'accès / portabilité.
 */
export async function GET(request: NextRequest) {
  const session = await getStaffSession();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  const email = request.nextUrl.searchParams.get("email") || "";
  if (!email) {
    return NextResponse.json({ success: false, error: "Email requis" }, { status: 400 });
  }

  const data = await exportSubjectData(email);
  await writeGdprAudit({
    action: "subject.export",
    actorId: session.user.id,
    subjectEmail: email,
  });

  return NextResponse.json({ success: true, data });
}
