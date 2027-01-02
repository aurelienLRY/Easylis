import { getPublicBranding } from "@/libs/settings/appSettings";
import { setEmailBranding } from "@/libs/settings/emailBranding";

/**
 * Charge la marque depuis les paramètres avant de générer un email serveur.
 */
export async function applyEmailBrandingFromSettings(): Promise<void> {
  try {
    const branding = await getPublicBranding();
    setEmailBranding({
      companyName: branding.companyName,
      contactEmail: branding.email,
      phone: branding.phone,
    });
  } catch {
    /* le template utilise alors le repli générique */
  }
}
