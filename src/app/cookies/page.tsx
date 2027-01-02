import { LegalPage } from "@/components/rgpd/LegalPage";

export const metadata = {
  title: "Cookies",
};

/**
 * Politique cookies publique.
 */
export default function CookiesPage() {
  return (
    <LegalPage title="Cookies et traceurs">
      <p>
        L&apos;application utilise uniquement des cookies strictement nécessaires au
        fonctionnement : session d&apos;authentification NextAuth.
      </p>
      <p>
        Le thème d&apos;affichage peut être mémorisé dans le stockage local du
        navigateur (`localStorage`). Ce n&apos;est pas un cookie publicitaire.
      </p>
      <p>
        Aucun cookie de mesure d&apos;audience ou de publicité n&apos;est déposé
        par l&apos;application.
      </p>
    </LegalPage>
  );
}
