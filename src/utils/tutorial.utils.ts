import type { TutorialRole, TutorialStep } from "@/types/tutorial.type";

/** Identifiant de la vague de nouveautés actuellement présentée. */
export const CURRENT_TUTORIAL_ID = "nouveautes-2027-01";

/** Événement pour ouvrir ou fermer le Menu pendant le tuto. */
export const TUTORIAL_OPEN_MENU_EVENT = "easylis:tour-menu";
/** Événement pour relancer le tuto depuis le Menu. */
export const TUTORIAL_REPLAY_EVENT = "easylis:tour-replay";

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: "welcome",
    title: "Les nouveautés",
    body: "Un court parcours montre ce qui a changé. Vous pouvez passer à tout moment. Une fois terminé, il ne se relance plus tout seul.",
  },
  {
    id: "menu",
    title: "Le Menu",
    body: "Cliquez sur Menu, en haut à droite. Les réglages du compte, et pour le gérant les paramètres, l'équipe et le suivi des données, sont rangés ici.",
    target: "menu",
    interactive: true,
  },
  {
    id: "menu-panel",
    title: "Ce que contient le Menu",
    body: "Gérer mon compte reste accessible à toute l'équipe. Le gérant y trouve aussi les paramètres de l'application, les équipes et le suivi des données.",
    target: "menu-panel",
    openMenu: true,
  },
  {
    id: "notification-bell",
    title: "La cloche des notifications",
    body: "Dans le Menu, la cloche active ou coupe les notifications de cet appareil, comme le thème sombre ou clair. Un bandeau peut aussi proposer de les activer.",
    target: "notification-bell",
    openMenu: true,
  },
  {
    id: "handler-badge",
    title: "Qui s'occupe de la session",
    body: "La pastille en haut à gauche indique le responsable. Photo ou initiales pour un membre, logo de la société si la demande vient du site web. Un autre compte peut toujours intervenir.",
    target: "handler-badge",
  },
  {
    id: "nav-booking",
    title: "Suivi des réservations",
    body: "Dans Réservations, chaque ligne a une colonne Suivi avec la même pastille. On voit qui a pris en charge la fiche.",
    target: "nav-booking",
  },
  {
    id: "nav-clients",
    title: "Suivi dans Mes clients",
    body: "La liste des clients reprend aussi la pastille, pour retrouver rapidement qui s'est occupé de chaque réservation.",
    target: "nav-clients",
  },
  {
    id: "stats-compare",
    title: "Comparer les années",
    body: "Sur les statistiques, les cases Comparer 2026 et Comparer 2025 superposent les années précédentes en pointillés.",
    target: "stats-compare",
  },
  {
    id: "menu-settings",
    title: "Email et téléphone de la société",
    body: "Dans Paramètres de l'application, l'email de la société et le contact public alimentent les emails automatiques. La signature peut garder le nom de la personne.",
    target: "menu-settings",
    roles: ["GERANT"],
    openMenu: true,
  },
];

/**
 * Indique si le compte a déjà vu cette vague de tuto.
 */
export function hasCompletedTutorial(
  completedTutorials: unknown,
  tutorialId = CURRENT_TUTORIAL_ID
): boolean {
  return Array.isArray(completedTutorials) && completedTutorials.includes(tutorialId);
}

/**
 * Ajoute l'identifiant du tuto sans doublon.
 */
export function markTutorialCompleted(
  completedTutorials: unknown,
  tutorialId = CURRENT_TUTORIAL_ID
): string[] {
  const current = Array.isArray(completedTutorials)
    ? completedTutorials.filter((item): item is string => typeof item === "string")
    : [];
  return current.includes(tutorialId) ? current : [...current, tutorialId];
}

/**
 * Étapes visibles selon le rôle du compte connecté.
 */
export function getTutorialSteps(roleCode?: string | null): TutorialStep[] {
  const role: TutorialRole = roleCode === "GERANT" ? "GERANT" : "SALARIE";
  return TUTORIAL_STEPS.filter((step) => !step.roles || step.roles.includes(role));
}

/**
 * Demande l'ouverture ou la fermeture du Menu pendant le tuto.
 */
export function dispatchTourMenu(open: boolean): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(TUTORIAL_OPEN_MENU_EVENT, { detail: { open } })
  );
}

/**
 * Relance le tuto depuis le Menu, même s'il a déjà été vu.
 */
export function dispatchTourReplay(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(TUTORIAL_REPLAY_EVENT));
}
