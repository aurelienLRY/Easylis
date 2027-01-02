import { describe, expect, it } from "vitest";
import {
  CURRENT_TUTORIAL_ID,
  getTutorialSteps,
  hasCompletedTutorial,
  markTutorialCompleted,
} from "@/utils/tutorial.utils";

describe("tuto des nouveautés", () => {
  it("considère un compte neuf comme non formé", () => {
    expect(hasCompletedTutorial(undefined)).toBe(false);
    expect(hasCompletedTutorial([])).toBe(false);
  });

  it("retient qu'un compte a déjà vu le tuto", () => {
    const completed = markTutorialCompleted([]);
    expect(completed).toEqual([CURRENT_TUTORIAL_ID]);
    expect(hasCompletedTutorial(completed)).toBe(true);
    expect(markTutorialCompleted(completed)).toEqual([CURRENT_TUTORIAL_ID]);
  });

  it("montre les paramètres seulement au gérant", () => {
    const managerSteps = getTutorialSteps("GERANT").map((step) => step.id);
    const staffSteps = getTutorialSteps("SALARIE").map((step) => step.id);
    expect(managerSteps).toContain("menu-settings");
    expect(staffSteps).not.toContain("menu-settings");
    expect(staffSteps).toContain("handler-badge");
    expect(staffSteps).toContain("notification-bell");
    expect(managerSteps).toContain("notification-bell");
  });
});
