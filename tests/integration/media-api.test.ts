import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { NextRequest } from "next/server";
import { connectDBOnce } from "@/libs/database/setting.mongoose";

vi.mock("@/libs/rgpd/auth", () => ({
  getStaffSession: vi.fn(),
}));

import { GET } from "@/app/api/media/[...path]/route";
import { getStaffSession } from "@/libs/rgpd/auth";
import { writeStorageFile } from "@/libs/storage/media";

describe("API de restitution des médias", () => {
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
    storageDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), "easylis-api-media-"));
    process.env.STORAGE_DIR = storageDir;
    vi.mocked(getStaffSession).mockResolvedValue(null);
  });

  afterEach(async () => {
    if (originalStorageDir === undefined) {
      delete process.env.STORAGE_DIR;
    } else {
      process.env.STORAGE_DIR = originalStorageDir;
    }
    await fs.promises.rm(storageDir, { recursive: true, force: true });
  });

  it("sert le logo sans session", async () => {
    await writeStorageFile("branding/logo.webp", Buffer.from("logo"));
    const response = await GET(new NextRequest("http://localhost/api/media/branding/logo.webp"), {
      params: Promise.resolve({ path: ["branding", "logo.webp"] }),
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/webp");
    expect(Buffer.from(await response.arrayBuffer()).toString()).toBe("logo");
  });

  it("sert encore le logo après disparition du fichier local", async () => {
    await writeStorageFile("branding/logo.webp", Buffer.from("logo-cache"));
    await fs.promises.rm(path.join(storageDir, "branding", "logo.webp"));

    const response = await GET(new NextRequest("http://localhost/api/media/branding/logo.webp"), {
      params: Promise.resolve({ path: ["branding", "logo.webp"] }),
    });
    expect(response.status).toBe(200);
    expect(Buffer.from(await response.arrayBuffer()).toString()).toBe("logo-cache");
  });

  it("refuse un avatar sans session", async () => {
    await writeStorageFile("avatars/a.webp", Buffer.from("avatar"));
    const response = await GET(new NextRequest("http://localhost/api/media/avatars/a.webp"), {
      params: Promise.resolve({ path: ["avatars", "a.webp"] }),
    });
    expect(response.status).toBe(401);
  });

  it("sert un avatar au personnel connecté", async () => {
    vi.mocked(getStaffSession).mockResolvedValue({
      user: { id: "user-1", _id: "user-1", email: "gerant@example.com" },
    } as never);
    await writeStorageFile("avatars/a.webp", Buffer.from("avatar"));
    const response = await GET(new NextRequest("http://localhost/api/media/avatars/a.webp"), {
      params: Promise.resolve({ path: ["avatars", "a.webp"] }),
    });
    expect(response.status).toBe(200);
    expect(Buffer.from(await response.arrayBuffer()).toString()).toBe("avatar");
  });

  it("refuse une traversée de répertoire", async () => {
    const response = await GET(new NextRequest("http://localhost/api/media/../.env"), {
      params: Promise.resolve({ path: ["..", ".env"] }),
    });
    expect(response.status).toBe(404);
  });
});
