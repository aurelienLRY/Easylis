import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getManagerUser } from "@/libs/rgpd/auth";
import { User } from "@/libs/database/models/User.model";
import { Role } from "@/libs/database/models/Role.model";
import { ensureRoles } from "@/libs/settings/appSettings";
import { ROLE_CODES, type RoleCode } from "@/libs/roles/constants";

/**
 * Liste l'équipe. Réservé au gérant.
 */
export async function GET() {
  const manager = await getManagerUser();
  if (!manager) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  const users = await User.find().select("-password").sort({ createdAt: 1 });
  return NextResponse.json({
    success: true,
    data: JSON.parse(JSON.stringify(users)),
  });
}

/**
 * Crée un compte salarié ou gérant. Réservé au gérant.
 */
export async function POST(req: Request) {
  const manager = await getManagerUser();
  if (!manager) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  const body = await req.json();
  const email = String(body.email || "").trim();
  const password = String(body.password || "");
  const username = String(body.username || "").trim();
  const lastName = String(body.lastName || "").trim();
  const firstName = String(body.firstName || "").trim();
  const roleCode = (body.roleCode || "SALARIE") as RoleCode;

  if (!email || !password || !username || !lastName) {
    return NextResponse.json(
      { success: false, error: "Email, mot de passe, identifiant et nom sont obligatoires" },
      { status: 400 }
    );
  }

  if (!ROLE_CODES.includes(roleCode)) {
    return NextResponse.json({ success: false, error: "Rôle invalide" }, { status: 400 });
  }

  if (password.length < 8) {
    return NextResponse.json(
      { success: false, error: "Le mot de passe doit contenir au moins 8 caractères" },
      { status: 400 }
    );
  }

  await ensureRoles();
  const role = await Role.findOne({ code: roleCode });
  const user = new User({
    email,
    password: await bcrypt.hash(password, 10),
    username,
    lastName,
    firstName: firstName || username,
    role: role?._id,
    roleCode,
  });
  await user.save();

  const created = user.toObject();
  delete created.password;
  return NextResponse.json({ success: true, data: created }, { status: 201 });
}
