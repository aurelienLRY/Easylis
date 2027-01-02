import { getAppSettings } from "@/libs/settings/appSettings";
import { getNeutralSettings } from "@/libs/settings/defaults";

/**
 * Identité du responsable de traitement.
 * Les valeurs viennent des paramètres d'installation, pas du code.
 */
export type DataController = {
  name: string;
  email: string;
  address: string;
  siret: string;
  dpoEmail: string;
  brand: string;
};

function displayOrPending(value: string, pending: string): string {
  return value?.trim() ? value.trim() : pending;
}

/**
 * Construit l'identité légale à partir de paramètres déjà lus.
 */
export function controllerFromSettings(settings: {
  companyName?: string;
  email?: string;
  address?: string;
  siret?: string;
  dpoEmail?: string;
  brandName?: string;
}): DataController {
  return {
    name: displayOrPending(settings.companyName || "", "Raison sociale à renseigner"),
    email: displayOrPending(settings.email || "", "Email à renseigner"),
    address: displayOrPending(settings.address || "", "Adresse à renseigner"),
    siret: displayOrPending(settings.siret || "", "SIRET à renseigner"),
    dpoEmail: displayOrPending(
      settings.dpoEmail || settings.email || "",
      "Référent données à renseigner"
    ),
    brand: settings.brandName?.trim() || "Easylis",
  };
}

/**
 * Lit l'identité du responsable de traitement depuis les paramètres.
 */
export async function getDataController(): Promise<DataController> {
  try {
    const settings = await getAppSettings();
    return controllerFromSettings(settings);
  } catch {
    return controllerFromSettings(getNeutralSettings());
  }
}
