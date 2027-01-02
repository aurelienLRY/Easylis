import { describe, expect, it } from "vitest";
import {
  buildHandlerInitials,
  buildUserHandler,
  buildWebsiteHandler,
  hasCustomAvatar,
  inferHandledBySource,
} from "@/utils/handler.utils";

describe("pastille responsable", () => {
  it("construit les initiales à partir du prénom et du nom", () => {
    expect(buildHandlerInitials("Ada", "Lovelace")).toBe("AL");
  });

  it("ignore l'avatar par défaut", () => {
    expect(hasCustomAvatar("/img/default-avatar.webp")).toBe(false);
    expect(hasCustomAvatar("/api/media/avatars/zoe.webp")).toBe(true);
  });

  it("prépare une pastille équipe sans photo", () => {
    const handler = buildUserHandler({
      firstName: "Ada",
      lastName: "Lovelace",
      avatar: "/img/default-avatar.webp",
    });
    expect(handler.initials).toBe("AL");
    expect(handler.avatarUrl).toBeNull();
    expect(handler.displayName).toBe("Ada Lovelace");
  });

  it("prépare la pastille du site web avec le logo", () => {
    const handler = buildWebsiteHandler("/api/media/branding/logo.webp");
    expect(handler.source).toBe("website");
    expect(handler.logoUrl).toBe("/api/media/branding/logo.webp");
  });

  it("reprend une ancienne réservation web sans champ de suivi", () => {
    expect(inferHandledBySource({ typeOfReservation: "ByWeb" })).toBe("website");
    expect(inferHandledBySource({ typeOfReservation: "ByCompany" })).toBeNull();
  });
});
