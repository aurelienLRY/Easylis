import { NextResponse } from "next/server";
import { getStaffUser } from "@/libs/rgpd/auth";
import { ensureRoles } from "@/libs/settings/appSettings";
import { Role } from "@/libs/database/models/Role.model";

/**
 * Liste les rôles back-office.
 */
export async function GET() {
  const user = await getStaffUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  await ensureRoles();
  const roles = await Role.find().sort({ code: 1 });
  return NextResponse.json({ success: true, data: roles });
}
