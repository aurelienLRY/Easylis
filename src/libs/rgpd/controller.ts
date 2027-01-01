/**
 * Identité du responsable de traitement.
 * Les valeurs viennent de l'environnement pour ne pas figer des mentions légales incomplètes.
 */
export type DataController = {
  name: string;
  email: string;
  address: string;
  siret: string;
  dpoEmail: string;
  brand: string;
};

/**
 * Lit l'identité du responsable de traitement.
 */
export function getDataController(): DataController {
  return {
    name: process.env.RGPD_CONTROLLER_NAME || "Occitanie Évasion",
    email: process.env.RGPD_CONTROLLER_EMAIL || "contact@occitanie-evasion.com",
    address:
      process.env.RGPD_CONTROLLER_ADDRESS ||
      "Adresse à compléter par l'exploitant",
    siret: process.env.RGPD_CONTROLLER_SIRET || "SIRET à compléter",
    dpoEmail:
      process.env.RGPD_DPO_EMAIL ||
      process.env.RGPD_CONTROLLER_EMAIL ||
      "contact@occitanie-evasion.com",
    brand: process.env.NEXT_PUBLIC_BRANDING_NAME || "Easylis",
  };
}
