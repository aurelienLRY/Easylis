import { NextResponse } from "next/server";
import { getManagerUser } from "@/libs/rgpd/auth";
import { User } from "@/libs/database/models/User.model";
import { Role } from "@/libs/database/models/Role.model";
import { ROLE_CODES, type RoleCode } from "@/libs/roles/constants";

/**
 * Met à jour le rôle d'un membre de l'équipe.
 */
export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const manager = await getManagerUser();
  if (!manager) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const roleCode = body.roleCode as RoleCode;
  if (!ROLE_CODES.includes(roleCode)) {
    return NextResponse.json({ success: false, error: "Rôle invalide" }, { status: 400 });
  }

  if (String(manager._id) === id && roleCode !== "GERANT") {
    return NextResponse.json(
      { success: false, error: "Le gérant ne peut pas retirer son propre rôle" },
      { status: 400 }
    );
  }

  const role = await Role.findOne({ code: roleCode });
  const user = await User.findByIdAndUpdate(
    id,
    { role: role?._id, roleCode },
    { returnDocument: "after" }
  );

  if (!user) {
    return NextResponse.json({ success: false, error: "Compte introuvable" }, { status: 404 });
  }

  const data = user.toObject();
  delete data.password;
  return NextResponse.json({ success: true, data });
}
