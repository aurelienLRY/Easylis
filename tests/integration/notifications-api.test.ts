import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import bcrypt from "bcryptjs";

vi.mock("@/libs/rgpd/auth", () => ({
  getStaffUser: vi.fn(),
}));

import { GET, POST, DELETE } from "@/app/api/notifications/route";
import { getStaffUser } from "@/libs/rgpd/auth";
import { User } from "@/libs/database/models/User.model";
import { PushSubscription } from "@/libs/database/models/PushSubscription.model";
import { PushConfig } from "@/libs/database/models/PushConfig.model";
import { resolveVapidConfig, sendStaffPush } from "@/libs/notifications/push";

describe("API des notifications", () => {
  let mongo: MongoMemoryServer;

  beforeAll(async () => {
    process.env.ENCRYPTION_KEY =
      process.env.ENCRYPTION_KEY || "12345678901234567890123456789012";
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
    await mongoose.connect(mongo.getUri(), { dbName: "easylis_notifications" });
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  beforeEach(async () => {
    vi.mocked(getStaffUser).mockResolvedValue(null);
    await PushSubscription.deleteMany({});
    await PushConfig.deleteMany({});
    await User.deleteMany({});
  });

  async function createStaff(roleCode: "GERANT" | "SALARIE") {
    return User.create({
      email: `${roleCode.toLowerCase()}@example.com`,
      username: roleCode.toLowerCase(),
      password: await bcrypt.hash("Test1234!", 10),
      firstName: "Lea",
      lastName: "Martin",
      roleCode,
    });
  }

  it("refuse un visiteur non connecté", async () => {
    const response = await GET();
    expect(response.status).toBe(401);
  });

  it("enregistre deux navigateurs pour le même compte", async () => {
    const user = await createStaff("GERANT");
    vi.mocked(getStaffUser).mockResolvedValue(user);

    const first = await POST(
      new Request("http://localhost/api/notifications", {
        method: "POST",
        body: JSON.stringify({
          subscription: {
            endpoint: "https://push.example.com/desktop",
            keys: { p256dh: "desktop-key", auth: "desktop-auth" },
          },
        }),
      }) as never
    );
    const second = await POST(
      new Request("http://localhost/api/notifications", {
        method: "POST",
        body: JSON.stringify({
          subscription: {
            endpoint: "https://push.example.com/phone",
            keys: { p256dh: "phone-key", auth: "phone-auth" },
          },
        }),
      }) as never
    );

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);

    const stored = await PushSubscription.find({ userId: String(user._id) });
    expect(stored).toHaveLength(2);

    const status = await GET();
    const payload = await status.json();
    expect(payload.data.deviceCount).toBe(2);
    expect(payload.data.eligible).toBe(true);
  });

  it("retire seulement le navigateur demandé", async () => {
    const user = await createStaff("SALARIE");
    vi.mocked(getStaffUser).mockResolvedValue(user);
    await PushSubscription.create({
      userId: String(user._id),
      endpoint: "https://push.example.com/phone",
      p256dh: "phone-key",
      auth: "phone-auth",
    });

    const response = await DELETE(
      new Request("http://localhost/api/notifications", {
        method: "DELETE",
        body: JSON.stringify({ endpoint: "https://push.example.com/phone" }),
      }) as never
    );
    expect(response.status).toBe(200);
    expect(await PushSubscription.countDocuments()).toBe(0);
  });

  it("prépare les clés VAPID en base si l'environnement ne les fournit pas", async () => {
    const previousPublic = process.env.VAPID_PUBLIC_KEY;
    const previousPrivate = process.env.VAPID_PRIVATE_KEY;
    const previousSubject = process.env.VAPID_SUBJECT;
    delete process.env.VAPID_PUBLIC_KEY;
    delete process.env.VAPID_PRIVATE_KEY;
    delete process.env.VAPID_SUBJECT;

    const user = await createStaff("GERANT");
    vi.mocked(getStaffUser).mockResolvedValue(user);

    const first = await resolveVapidConfig();
    const second = await resolveVapidConfig();
    expect(first?.publicKey).toBeTruthy();
    expect(second?.publicKey).toBe(first?.publicKey);
    expect(await PushConfig.countDocuments()).toBe(1);

    const status = await GET();
    const payload = await status.json();
    expect(payload.data.configured).toBe(true);
    expect(payload.data.publicKey).toBe(first?.publicKey);

    const sent = await sendStaffPush({
      title: "Réservation en attente",
      body: "Une demande du site web attend une validation.",
      url: "/dashboard/booking",
      tag: "pending-website-booking",
    });
    expect(sent).toBe(0);

    if (previousPublic) process.env.VAPID_PUBLIC_KEY = previousPublic;
    if (previousPrivate) process.env.VAPID_PRIVATE_KEY = previousPrivate;
    if (previousSubject) process.env.VAPID_SUBJECT = previousSubject;
  });
});
