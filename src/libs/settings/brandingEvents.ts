export const BRANDING_UPDATED_EVENT = "easylis:branding-updated";

/**
 * Prévient l'en-tête qu'il faut relire le nom et le logo.
 */
export function notifyBrandingUpdated() {
  if (typeof window === "undefined") {
    return;
  }
  window.dispatchEvent(new Event(BRANDING_UPDATED_EVENT));
}
