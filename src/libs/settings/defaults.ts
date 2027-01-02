import type { IAppSettings } from "@/libs/database/models/AppSettings.model";

/**
 * Valeurs neutres utilisées avant l'installation ou en l'absence de saisie.
 * Aucune identité d'exploitant n'est figée dans le logiciel.
 */
export function getNeutralSettings(): IAppSettings {
  return {
    key: "app",
    installed: false,
    brandName: process.env.NEXT_PUBLIC_BRANDING_NAME || "Easylis",
    companyName: process.env.RGPD_CONTROLLER_NAME || "",
    email: process.env.RGPD_CONTROLLER_EMAIL || "",
    phone: "",
    address: process.env.RGPD_CONTROLLER_ADDRESS || "",
    siret: process.env.RGPD_CONTROLLER_SIRET || "",
    dpoEmail:
      process.env.RGPD_DPO_EMAIL || process.env.RGPD_CONTROLLER_EMAIL || "",
    logoPath: null,
  };
}

/**
 * Indique si l'identité légale minimale est renseignée.
 */
export function hasLegalIdentity(settings: Pick<IAppSettings, "companyName" | "address" | "siret" | "email">): boolean {
  return Boolean(
    settings.companyName?.trim() &&
      settings.address?.trim() &&
      settings.siret?.trim() &&
      settings.email?.trim()
  );
}
