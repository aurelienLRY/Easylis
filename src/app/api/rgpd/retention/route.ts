import { NextResponse } from "next/server";
import { getStaffSession } from "@/libs/rgpd/auth";
import { runRetentionPolicy } from "@/libs/rgpd/retention";

/**
 * Lance manuellement la politique de conservation.
 */
export async function POST() {
  const session = await getStaffSession();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  const result = await runRetentionPolicy(session.user.id);
  return NextResponse.json({ success: true, data: result });
}
