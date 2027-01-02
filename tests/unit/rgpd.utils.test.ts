import { describe, expect, it } from "vitest";
import { hashEmail } from "@/utils/cryptoSafe";
import { monthsAgo, yearsAgo } from "@/libs/rgpd/retention";
import { normalizeEmail } from "@/libs/rgpd/subjectRights";
import { GDPR_RESPONSE_DAYS, PRIVACY_POLICY_VERSION } from "@/libs/rgpd/constants";

describe("outils RGPD", () => {
  it("normalise et hashe un email de façon stable", () => {
    expect(normalizeEmail("  Alice@Example.com ")).toBe("alice@example.com");
    expect(hashEmail("Alice@Example.com")).toBe(hashEmail("alice@example.com"));
  });

  it("calcule les dates de conservation", () => {
    const from = new Date("2027-01-01T00:00:00.000Z");
    expect(yearsAgo(3, from).getFullYear()).toBe(2024);
    expect(monthsAgo(12, from).getFullYear()).toBe(2026);
  });

  it("expose la version de politique et le délai de réponse", () => {
    expect(PRIVACY_POLICY_VERSION).toBe("2027-01-01");
    expect(GDPR_RESPONSE_DAYS).toBe(30);
  });
});
