import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDBOnce } from "@/libs/database/setting.mongoose";
import { User } from "@/libs/database/models/User.model";
import { Role } from "@/libs/database/models/Role.model";
import {
  ensureRoles,
  isAppInstalled,
  saveAppSettings,
} from "@/libs/settings/appSettings";
import { hasLegalIdentity } from "@/libs/settings/defaults";

/**
 * Première installation : identité de l'exploitant et compte gérant.
 */
export async function POST(req: Request) {
  try {
    if (await isAppInstalled()) {
      return NextResponse.json(
        { success: false, error: "L'application est déjà installée" },
        { status: 409 }
      );
    }

    const body = await req.json();
    const brandName = String(body.brandName || "Easylis").trim();
    const companyName = String(body.companyName || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const address = String(body.address || "").trim();
    const siret = String(body.siret || "").trim();
    const dpoEmail = String(body.dpoEmail || email).trim();
    const adminEmail = String(body.adminEmail || "").trim();
    const adminPassword = String(body.adminPassword || "");
    const adminUsername = String(body.adminUsername || "").trim();
    const adminLastName = String(body.adminLastName || "").trim();
    const adminFirstName = String(body.adminFirstName || "").trim();

    if (
      !hasLegalIdentity({ companyName, address, siret, email }) ||
      !adminEmail ||
      !adminPassword ||
      !adminUsername ||
      !adminLastName
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Raison sociale, adresse, SIRET, email, et compte gérant sont obligatoires",
        },
        { status: 400 }
      );
    }

    if (adminPassword.length < 8) {
      return NextResponse.json(
        { success: false, error: "Le mot de passe doit contenir au moins 8 caractères" },
        { status: 400 }
      );
    }

    await connectDBOnce();
    await ensureRoles();

    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      return NextResponse.json(
        { success: false, error: "Des comptes existent déjà" },
        { status: 409 }
      );
    }

    const managerRole = await Role.findOne({ code: "GERANT" });
    const user = new User({
      email: adminEmail,
      password: await bcrypt.hash(adminPassword, 10),
      username: adminUsername,
      lastName: adminLastName,
      firstName: adminFirstName || adminUsername,
      role: managerRole?._id,
      roleCode: "GERANT",
    });
    await user.save();

    await saveAppSettings(
      {
        brandName,
        companyName,
        email,
        phone,
        address,
        siret,
        dpoEmail,
      },
      { installed: true }
    );

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Installation impossible:", error);
    return NextResponse.json(
      { success: false, error: "Installation impossible : base de données inaccessible" },
      { status: 500 }
    );
  }
}
