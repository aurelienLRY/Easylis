import { describe, expect, it } from "vitest";
import { capitalizeFirstLetter } from "@/utils/typo.utils";

describe("typo.utils", () => {
  it("met la première lettre en majuscule et le reste en minuscules", () => {
    expect(capitalizeFirstLetter("aURÉLIEN")).toBe("Aurélien");
  });
});
