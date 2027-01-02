import { NextResponse } from "next/server";
import { getManagerUser } from "@/libs/rgpd/auth";
import { getAppSettings, saveAppSettings } from "@/libs/settings/appSettings";

/**
 * Lit les paramètres d'exploitation. Réservé au gérant.
 */
export async function GET() {
  const manager = await getManagerUser();
  if (!manager) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  const settings = await getAppSettings();
  return NextResponse.json({ success: true, data: settings });
}

/**
 * Met à jour les paramètres d'exploitation. Réservé au gérant.
 */
export async function PUT(req: Request) {
  const manager = await getManagerUser();
  if (!manager) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  const body = await req.json();
  const settings = await saveAppSettings({
    brandName: body.brandName,
    companyName: body.companyName,
    email: body.email,
    phone: body.phone,
    address: body.address,
    siret: body.siret,
    dpoEmail: body.dpoEmail,
  });

  return NextResponse.json({ success: true, data: settings });
}
