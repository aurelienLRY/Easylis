import { LegalPage } from "@/components/rgpd/LegalPage";
import { getDataController } from "@/libs/rgpd/controller";

export const metadata = {
  title: "Mentions légales",
};

/**
 * Mentions légales publiques.
 */
export default async function LegalNoticePage() {
  const controller = await getDataController();
  return (
    <LegalPage title="Mentions légales">
      <p>Éditeur : {controller.name}</p>
      <p>Adresse : {controller.address}</p>
      <p>SIRET : {controller.siret}</p>
      <p>Contact : {controller.email}</p>
      <p>
        Application : {controller.brand}, outil de gestion d&apos;activités et de
        réservations.
      </p>
      <p>
        Les données personnelles sont décrites dans la{" "}
        <a className="underline" href="/confidentialite">
          politique de confidentialité
        </a>
        .
      </p>
    </LegalPage>
  );
}
