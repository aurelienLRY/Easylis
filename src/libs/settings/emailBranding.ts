/**
 * Marque utilisée dans les emails. Les valeurs viennent des paramètres d'installation.
 */
export type EmailBranding = {
  companyName: string;
  contactEmail: string;
  phone: string;
};

let cachedBranding: EmailBranding = {
  companyName: "l'équipe",
  contactEmail: "",
  phone: "",
};

/**
 * Mémorise la marque côté client ou serveur pour les templates d'emails.
 */
export function setEmailBranding(branding: Partial<EmailBranding>): void {
  cachedBranding = {
    companyName: branding.companyName?.trim() || cachedBranding.companyName,
    contactEmail: branding.contactEmail?.trim() || cachedBranding.contactEmail,
    phone: branding.phone?.trim() || cachedBranding.phone,
  };
}

/**
 * Lit la marque mémorisée pour les emails.
 */
export function getEmailBranding(): EmailBranding {
  return cachedBranding;
}
