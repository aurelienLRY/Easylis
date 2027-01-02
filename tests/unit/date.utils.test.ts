import { describe, expect, it } from "vitest";
import { formatDate, getMonthValue, getYearString } from "@/utils/date.utils";

describe("date.utils", () => {
  it("formate une date en YYYY-MM-DD", () => {
    expect(formatDate("2026-04-11T10:00:00.000Z")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("retourne le nom du mois en français", () => {
    expect(getMonthValue(0)).toBe("Janvier");
    expect(getMonthValue(11)).toBe("Décembre");
  });

  it("retourne l'année courante", () => {
    expect(getYearString()).toBe(String(new Date().getFullYear()));
  });
});
