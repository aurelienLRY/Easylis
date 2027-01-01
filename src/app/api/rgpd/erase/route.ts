import { NextRequest, NextResponse } from "next/server";
import { getStaffSession } from "@/libs/rgpd/auth";
import { eraseSubjectData } from "@/libs/rgpd/subjectRights";

/**
 * Anonymise les données d'une personne à la demande du responsable de traitement.
 */
export async function POST(request: NextRequest) {
  const session = await getStaffSession();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  const body = await request.json();
  const email = String(body.email || "");
  if (!email) {
    return NextResponse.json({ success: false, error: "Email requis" }, { status: 400 });
  }

  const result = await eraseSubjectData(email, session.user.id);
  return NextResponse.json({ success: true, data: result });
}
