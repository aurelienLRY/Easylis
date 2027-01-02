import { NextResponse } from "next/server";
import { isAppInstalled } from "@/libs/settings/appSettings";

/**
 * Indique si la première installation a déjà été faite.
 */
export async function GET() {
  try {
    const installed = await isAppInstalled();
    return NextResponse.json({ success: true, data: { installed } });
  } catch {
    return NextResponse.json(
      { success: false, error: "Impossible de lire l'état d'installation" },
      { status: 503 }
    );
  }
}
