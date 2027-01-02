import { afterEach, describe, expect, it } from "vitest";
import path from "path";
import {
  getStorageRoot,
  mediaContentType,
  normalizeMediaRelativePath,
  resolveStorageFile,
  toMediaUrl,
} from "@/libs/storage/paths";
import { resolveAvatarSrc } from "@/utils/avatarUrl";
import { isManagerPath, isManagerRole } from "@/libs/roles/constants";
import { controllerFromSettings } from "@/libs/rgpd/controller";
import { hasLegalIdentity, getNeutralSettings } from "@/libs/settings/defaults";
import { getEmailBranding, setEmailBranding } from "@/libs/settings/emailBranding";

const originalStorageDir = process.env.STORAGE_DIR;

afterEach(() => {
  if (originalStorageDir === undefined) {
    delete process.env.STORAGE_DIR;
  } else {
    process.env.STORAGE_DIR = originalStorageDir;
  }
});

describe("stockage média hors public", () => {
  it("accepte uniquement avatars et branding", () => {
    expect(normalizeMediaRelativePath("avatars/photo.webp")).toBe(
      "avatars/photo.webp"
    );
    expect(normalizeMediaRelativePath("branding/logo.webp")).toBe(
      "branding/logo.webp"
    );
    expect(normalizeMediaRelativePath("avatars\\photo.webp")).toBe(
      "avatars/photo.webp"
    );
    expect(normalizeMediaRelativePath("../secret.txt")).toBeNull();
    expect(normalizeMediaRelativePath("avatars/../../.env")).toBeNull();
    expect(normalizeMediaRelativePath("img/avatar/x.webp")).toBeNull();
    expect(normalizeMediaRelativePath("")).toBeNull();
  });

  it("résout un fichier dans la racine de stockage", () => {
    const resolved = resolveStorageFile("avatars/photo.webp");
    expect(resolved).toBeTruthy();
    expect(resolved?.replaceAll("\\", "/")).toContain("/storage/avatars/photo.webp");
  });

  it("respecte STORAGE_DIR", () => {
    process.env.STORAGE_DIR = path.join(process.cwd(), "tmp-storage-test");
    expect(getStorageRoot().replaceAll("\\", "/")).toContain("/tmp-storage-test");
    expect(
      resolveStorageFile("branding/logo.webp")?.replaceAll("\\", "/")
    ).toContain("/tmp-storage-test/branding/logo.webp");
  });

  it("construit l'URL API de restitution", () => {
    expect(toMediaUrl("avatars/photo.webp")).toBe("/api/media/avatars/photo.webp");
    expect(toMediaUrl("../secret")).toBe("/img/default-avatar.webp");
  });

  it("déduit le type MIME", () => {
    expect(mediaContentType("logo.webp")).toBe("image/webp");
    expect(mediaContentType("logo.PNG")).toBe("image/png");
    expect(mediaContentType("file.bin")).toBe("application/octet-stream");
  });
});

describe("avatars et rôles", () => {
  it("restitue les anciens chemins public et les nouveaux médias", () => {
    expect(resolveAvatarSrc(null)).toBe("/img/default-avatar.webp");
    expect(resolveAvatarSrc("/img/default-avatar.webp")).toBe(
      "/img/default-avatar.webp"
    );
    expect(resolveAvatarSrc("img/avatar/old.webp")).toBe("/img/avatar/old.webp");
    expect(resolveAvatarSrc("/api/media/avatars/a.webp")).toBe(
      "/api/media/avatars/a.webp"
    );
    expect(resolveAvatarSrc("avatars/a.webp")).toBe("/api/media/avatars/a.webp");
  });

  it("réserve paramètres, RGPD et équipe au gérant", () => {
    expect(isManagerRole("GERANT")).toBe(true);
    expect(isManagerRole("SALARIE")).toBe(false);
    expect(isManagerRole(null)).toBe(false);
    expect(isManagerPath("/dashboard/setting")).toBe(true);
    expect(isManagerPath("/dashboard/staff")).toBe(true);
    expect(isManagerPath("/dashboard/rgpd")).toBe(true);
    expect(isManagerPath("/dashboard/session")).toBe(false);
  });
});

describe("identité légale depuis les paramètres", () => {
  it("n'invente pas d'exploitant", () => {
    const controller = controllerFromSettings({});
    expect(controller.name).toBe("Raison sociale à renseigner");
    expect(controller.siret).toBe("SIRET à renseigner");
    expect(controller.address).toBe("Adresse à renseigner");
    expect(
      hasLegalIdentity({
        companyName: "Client Demo",
        address: "1 rue Test",
        siret: "123",
        email: "a@b.c",
      })
    ).toBe(true);
    expect(
      hasLegalIdentity({
        companyName: "  ",
        address: "1 rue Test",
        siret: "123",
        email: "a@b.c",
      })
    ).toBe(false);
  });

  it("garde des valeurs neutres avant installation", () => {
    const settings = getNeutralSettings();
    expect(settings.installed).toBe(false);
    expect(settings.brandName).toBeTruthy();
  });
});

describe("marque des emails", () => {
  it("mémorise le nom de société saisi à l'installation", () => {
    setEmailBranding({
      companyName: "Client Demo",
      contactEmail: "contact@client-demo.test",
      phone: "0102030405",
    });
    expect(getEmailBranding()).toEqual({
      companyName: "Client Demo",
      contactEmail: "contact@client-demo.test",
      phone: "0102030405",
    });
  });
});
