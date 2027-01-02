import { afterEach, beforeEach, describe, expect, it } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import {
  deleteStorageFile,
  readMediaFile,
  writeStorageFile,
} from "@/libs/storage/media";

describe("écriture et lecture des médias", () => {
  let storageDir: string;
  const originalStorageDir = process.env.STORAGE_DIR;

  beforeEach(async () => {
    storageDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), "easylis-media-"));
    process.env.STORAGE_DIR = storageDir;
  });

  afterEach(async () => {
    if (originalStorageDir === undefined) {
      delete process.env.STORAGE_DIR;
    } else {
      process.env.STORAGE_DIR = originalStorageDir;
    }
    await fs.promises.rm(storageDir, { recursive: true, force: true });
  });

  it("écrit hors de public puis restitue le fichier", async () => {
    const payload = Buffer.from("logo-test");
    await writeStorageFile("branding/logo.webp", payload);

    const stored = path.join(storageDir, "branding", "logo.webp");
    expect(stored.replaceAll("\\", "/")).not.toContain("/public/");
    expect(fs.existsSync(stored)).toBe(true);

    const read = await readMediaFile("branding/logo.webp");
    expect(read?.contentType).toBe("image/webp");
    expect(read?.buffer.toString()).toBe("logo-test");
  });

  it("refuse un chemin hors périmètre", async () => {
    await expect(writeStorageFile("../secret.txt", Buffer.from("x"))).rejects.toThrow(
      "Chemin de stockage invalide"
    );
    expect(await readMediaFile("../secret.txt")).toBeNull();
  });

  it("supprime un fichier existant sans échouer s'il est absent", async () => {
    await writeStorageFile("avatars/a.webp", Buffer.from("avatar"));
    await deleteStorageFile("avatars/a.webp");
    expect(await readMediaFile("avatars/a.webp")).toBeNull();
    await deleteStorageFile("avatars/a.webp");
  });
});
