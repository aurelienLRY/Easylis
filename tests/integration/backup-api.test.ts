import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { mkdtemp, mkdir, writeFile } from "fs/promises";
import os from "os";
import path from "path";

vi.mock("@/libs/rgpd/auth", () => ({
  getManagerUser: vi.fn(),
}));

import { GET as downloadBackup } from "@/app/api/settings/backup/route";
import { GET as downloadExport } from "@/app/api/settings/export/route";
import { getManagerUser } from "@/libs/rgpd/auth";
import { User } from "@/libs/database/models/User.model";
import { saveAppSettings } from "@/libs/settings/appSettings";

describe("API de sauvegarde et d'export", () => {
  let mongo: MongoMemoryServer;
  let storageDir: string;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
    storageDir = await mkdtemp(path.join(os.tmpdir(), "easylis-backup-"));
    process.env.STORAGE_DIR = storageDir;
    await mongoose.connect(mongo.getUri(), { dbName: "easylis_backup" });
    await mkdir(path.join(storageDir, "branding"), { recursive: true });
    await writeFile(path.join(storageDir, "branding", "logo.webp"), "logo-bytes");
    await saveAppSettings(
      {
        companyName: "Client Demo",
        email: "contact@client-demo.test",
        address: "10 rue des Tests",
        siret: "12345678900011",
      },
      { installed: true }
    );
    await User.create({
      email: "gerant@client-demo.test",
      password: "hashed",
      username: "gerant",
      lastName: "Martin",
      firstName: "Lea",
      roleCode: "GERANT",
    });
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  beforeEach(() => {
    vi.mocked(getManagerUser).mockResolvedValue(null);
  });

  it("refuse la sauvegarde sans gérant", async () => {
    const response = await downloadBackup();
    expect(response.status).toBe(401);
  });

  it("refuse l'export sans gérant", async () => {
    const response = await downloadExport();
    expect(response.status).toBe(401);
  });

  it("télécharge une archive avec la base et les fichiers", async () => {
    vi.mocked(getManagerUser).mockResolvedValue({
      _id: "manager-1",
      roleCode: "GERANT",
    } as never);

    const response = await downloadBackup();
    const buffer = Buffer.from(await response.arrayBuffer());
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("application/zip");
    expect(buffer.subarray(0, 2).toString()).toBe("PK");
    expect(buffer.includes(Buffer.from("database/dump.json"))).toBe(true);
    expect(buffer.includes(Buffer.from("files/branding/logo.webp"))).toBe(true);
    expect(buffer.includes(Buffer.from("logo-bytes"))).toBe(true);
    expect(buffer.includes(Buffer.from("Client Demo"))).toBe(true);
  });

  it("exporte les données lisibles sans mot de passe", async () => {
    vi.mocked(getManagerUser).mockResolvedValue({
      _id: "manager-1",
      roleCode: "GERANT",
    } as never);

    const response = await downloadExport();
    const payload = JSON.parse(await response.text());
    expect(response.status).toBe(200);
    expect(payload.users[0].email).toBe("gerant@client-demo.test");
    expect(payload.users[0].firstName).toBe("Lea");
    expect(payload.users[0].password).toBeUndefined();
    expect(payload.settings[0].companyName).toBe("Client Demo");
  });
});
