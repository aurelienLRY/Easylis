/**
 * Étape du tuto guidé des nouveautés.
 * `target` correspond à l'attribut `data-tour` de l'élément mis en avant.
 */
export type TutorialRole = "GERANT" | "SALARIE";

export type TutorialStep = {
  id: string;
  title: string;
  body: string;
  target?: string;
  roles?: TutorialRole[];
  openMenu?: boolean;
  interactive?: boolean;
};

export type TutorialStatus = {
  tutorialId: string;
  completed: boolean;
};
