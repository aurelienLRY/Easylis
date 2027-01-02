import { NextResponse } from "next/server";
import { getPublicBranding } from "@/libs/settings/appSettings";

/**
 * Marque et identité affichables publiquement.
 */
export async function GET() {
  try {
    const branding = await getPublicBranding();
    return NextResponse.json({ success: true, data: branding });
  } catch {
    return NextResponse.json({
      success: true,
      data: {
        installed: true,
        brandName: "Easylis",
        companyName: "Easylis",
        email: "",
        phone: "",
        logoUrl: "/img/Easylis.png",
      },
    });
  }
}
