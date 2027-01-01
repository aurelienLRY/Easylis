import { NextResponse } from "next/server";
import { connectDBOnce, GdprAuditLog } from "@/libs/database";
import { getStaffSession } from "@/libs/rgpd/auth";

/**
 * Liste les dernières actions RGPD journalisées.
 */
export async function GET() {
  const session = await getStaffSession();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  await connectDBOnce();
  const logs = await GdprAuditLog.find().sort({ createdAt: -1 }).limit(100);
  return NextResponse.json({ success: true, data: logs });
}
