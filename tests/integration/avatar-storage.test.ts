import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import sharp from "sharp";
import { connectDBOnce } from "@/libs/database/setting.mongoose";
import { uploadAvatarAction } from "@/utils/avatar.utils";
import { readMediaFile } from "@/libs/storage/media";

describe("upload d'avatar hors public", () => {
  let storageDir: string;
  let mongo: MongoMemoryServer;
  const originalStorageDir = process.env.STORAGE_DIR;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
    await connectDBOnce();
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  beforeEach(async () => {
    storageDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), "easylis-avatar-"));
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

  it("enregistre l'avatar en webp dans storage/avatars", async () => {
    const png = await sharp({
      create: {
        width: 32,
        height: 32,
        channels: 3,
        background: { r: 20, g: 80, b: 140 },
      },
    })
      .png()
      .toBuffer();

    const file = new File([png], "avatar.png", { type: "image/png" });
    const formData = new FormData();
    formData.append("avatar", file);

    const result = await uploadAvatarAction(formData, "user-42");
    expect(result.success).toBe(true);
    expect(result.data?.avatar).toMatch(/^\/api\/media\/avatars\/avatar-user-42-/);

    const relative = result.data!.avatar.replace("/api/media/", "");
    const stored = await readMediaFile(relative);
    expect(stored?.contentType).toBe("image/webp");
    expect(fs.existsSync(path.join(storageDir, relative))).toBe(true);
    expect(path.join(storageDir, relative).replaceAll("\\", "/")).not.toContain("/public/");
  });
});
