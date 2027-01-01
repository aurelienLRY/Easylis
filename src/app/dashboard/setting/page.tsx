import { redirect } from "next/navigation";

/**
 * Les réglages redirigent vers le suivi RGPD, seul écran d'administration de conformité.
 */
export default function SettingPage() {
  redirect("/dashboard/rgpd");
}