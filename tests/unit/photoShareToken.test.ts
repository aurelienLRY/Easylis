import { describe, expect, it } from "vitest";
import {
  createPhotoShareToken,
  verifyPhotoShareToken,
} from "@/libs/utils/photoShareToken.utils";

describe("photoShareToken", () => {
  it("crée un jeton vérifiable", () => {
    const token = createPhotoShareToken("session-1", "customer-1", 60_000);
    expect(verifyPhotoShareToken(token)).toEqual({
      sessionId: "session-1",
      customerId: "customer-1",
    });
  });

  it("rejette un jeton altéré ou expiré", () => {
    const token = createPhotoShareToken("session-1", "customer-1", 60_000);
    const [payload, signature] = token.split(".");
    const tamperedSignature = `${signature.slice(0, -1)}${signature.endsWith("a") ? "b" : "a"}`;
    expect(verifyPhotoShareToken(`${payload}.${tamperedSignature}`)).toBeNull();

    const expired = createPhotoShareToken("session-1", "customer-1", -1);
    expect(verifyPhotoShareToken(expired)).toBeNull();
  });
});
