import { IEmailScenario, ITemplateData } from "./types";
import { generateEmailTemplate } from "./base.template";

/**
 * Génère le HTML d'un email à partir d'un scénario et de ses données.
 */
export const generateEmail = (
  scenario: IEmailScenario,
  data: ITemplateData
): string => {
  const templateData = scenario.template(data);
  return generateEmailTemplate(templateData);
};

export { emailScenarios } from "./scenarios";
