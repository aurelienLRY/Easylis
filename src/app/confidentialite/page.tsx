import { LegalPage } from "@/components/rgpd/LegalPage";
import { getDataController } from "@/libs/rgpd/controller";
import {
  BOOKING_PII_RETENTION_YEARS,
  EMAIL_LOG_RETENTION_MONTHS,
  GDPR_RESPONSE_DAYS,
  PRIVACY_POLICY_VERSION,
} from "@/libs/rgpd/constants";

export const metadata = {
  title: "Politique de confidentialité",
};

/**
 * Politique de confidentialité publique.
 */
export default async function PrivacyPage() {
  const controller = await getDataController();

  return (
    <LegalPage title="Politique de confidentialité">
      <p>Version {PRIVACY_POLICY_VERSION}.</p>
      <h2 className="text-xl font-semibold">Responsable de traitement</h2>
      <p>
        {controller.name}, {controller.address}. Contact : {controller.email}.
        DPO / référent données : {controller.dpoEmail}.
      </p>
      <h2 className="text-xl font-semibold">Données traitées</h2>
      <ul className="list-disc pl-5">
        <li>Clients : identité, email, téléphone, participants (taille, poids), réservation.</li>
        <li>Personnel : compte, email, téléphone, jetons Google Calendar.</li>
        <li>Journaux d&apos;emails et photos de session.</li>
      </ul>
      <h2 className="text-xl font-semibold">Finalités et bases légales</h2>
      <ul className="list-disc pl-5">
        <li>Exécution du contrat de réservation d&apos;activité.</li>
        <li>Intérêt légitime : sécurité du compte, suivi des emails, prévention de la fraude.</li>
        <li>Obligation légale : conservation comptable des montants.</li>
      </ul>
      <h2 className="text-xl font-semibold">Destinataires</h2>
      <p>
        Personnel habilité, hébergeur MongoDB, prestataire SMTP, Google Calendar
        si la synchro est activée, stockage des photos, site marchand pour les
        réservations web.
      </p>
      <h2 className="text-xl font-semibold">Durées</h2>
      <ul className="list-disc pl-5">
        <li>Identité client : {BOOKING_PII_RETENTION_YEARS} ans après la session, puis anonymisation.</li>
        <li>Journaux d&apos;emails : {EMAIL_LOG_RETENTION_MONTHS} mois.</li>
        <li>Photos : 3 mois.</li>
        <li>Montants : conservation comptable, sans identité une fois anonymisés.</li>
      </ul>
      <h2 className="text-xl font-semibold">Vos droits</h2>
      <p>
        Accès, rectification, effacement, limitation, opposition et portabilité.
        Délai de réponse : {GDPR_RESPONSE_DAYS} jours.{" "}
        <a className="underline" href="/donnees-personnelles">
          Faire une demande
        </a>
        . Réclamation possible auprès de la CNIL.
      </p>
    </LegalPage>
  );
}
