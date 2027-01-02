import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import bcrypt from "bcryptjs";

vi.mock("@/libs/rgpd/auth", () => ({
  getStaffUser: vi.fn(),
}));

import { GET, POST } from "@/app/api/tutorial/route";
import { getStaffUser } from "@/libs/rgpd/auth";
import { User } from "@/libs/database/models/User.model";
import { CURRENT_TUTORIAL_ID } from "@/utils/tutorial.utils";

describe("API du tuto des nouveautés", () => {
  let mongo: MongoMemoryServer;

  beforeAll(async () => {
    process.env.ENCRYPTION_KEY =
      process.env.ENCRYPTION_KEY || "12345678901234567890123456789012";
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
    await mongoose.connect(mongo.getUri(), { dbName: "easylis_tutorial" });
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  beforeEach(() => {
    vi.mocked(getStaffUser).mockResolvedValue(null);
  });

  it("refuse un visiteur non connecté", async () => {
    const response = await GET();
    expect(response.status).toBe(401);
  });

  it("enregistre la lecture du tuto sur le compte", async () => {
    const user = await User.create({
      email: "lea@example.com",
      username: "lea",
      password: await bcrypt.hash("Test1234!", 10),
      firstName: "Lea",
      lastName: "Martin",
    });
    vi.mocked(getStaffUser).mockResolvedValue(user);

    const before = await GET();
    const beforePayload = await before.json();
    expect(beforePayload.data.completed).toBe(false);

    const saved = await POST();
    const savedPayload = await saved.json();
    expect(savedPayload.data.completed).toBe(true);

    const stored = await User.findById(user._id);
    expect(stored?.completedTutorials).toContain(CURRENT_TUTORIAL_ID);

    vi.mocked(getStaffUser).mockResolvedValue(stored);
    const after = await GET();
    const afterPayload = await after.json();
    expect(afterPayload.data.completed).toBe(true);
  });
});
