import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import bcrypt from "bcryptjs";

vi.mock("@/libs/rgpd/auth", () => ({
  getManagerUser: vi.fn(),
  getStaffUser: vi.fn(),
}));

import { GET as getSettings, PUT as putSettings } from "@/app/api/settings/route";
import { GET as getStaff, POST as createStaff } from "@/app/api/staff/route";
import { GET as getRoles } from "@/app/api/roles/route";
import { getManagerUser, getStaffUser } from "@/libs/rgpd/auth";
import { User } from "@/libs/database/models/User.model";
import { saveAppSettings } from "@/libs/settings/appSettings";

describe("API paramètres et équipe", () => {
  let mongo: MongoMemoryServer;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
    await mongoose.connect(mongo.getUri(), { dbName: "easylis_settings" });
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  beforeEach(() => {
    vi.mocked(getManagerUser).mockResolvedValue(null);
    vi.mocked(getStaffUser).mockResolvedValue(null);
  });

  it("refuse les paramètres sans gérant", async () => {
    const response = await getSettings();
    expect(response.status).toBe(401);
  });

  it("enregistre l'identité pour le gérant", async () => {
    vi.mocked(getManagerUser).mockResolvedValue({ _id: "manager-1", roleCode: "GERANT" } as never);
    await saveAppSettings(
      {
        companyName: "Client Demo",
        address: "10 rue des Tests",
        siret: "12345678900011",
        email: "contact@client-demo.test",
      },
      { installed: true }
    );

    const update = await putSettings(
      new Request("http://localhost/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: "Client Demo 2",
          siret: "12345678900012",
        }),
      })
    );
    const updated = await update.json();
    expect(update.status).toBe(200);
    expect(updated.data.companyName).toBe("Client Demo 2");

    const read = await getSettings();
    const payload = await read.json();
    expect(payload.data.siret).toBe("12345678900012");
  });

  it("liste les rôles pour un compte connecté", async () => {
    vi.mocked(getStaffUser).mockResolvedValue({ _id: "user-1", roleCode: "SALARIE" } as never);
    const response = await getRoles();
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.data.map((role: { code: string }) => role.code).sort()).toEqual([
      "GERANT",
      "SALARIE",
    ]);
  });

  it("crée un salarié uniquement pour le gérant", async () => {
    const forbidden = await createStaff(
      new Request("http://localhost/api/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "salarie@example.com",
          password: "Test1234!",
          username: "salarie",
          lastName: "Durand",
        }),
      })
    );
    expect(forbidden.status).toBe(401);

    vi.mocked(getManagerUser).mockResolvedValue({ _id: "manager-1", roleCode: "GERANT" } as never);
    await User.create({
      email: "gerant@example.com",
      username: "gerant",
      password: await bcrypt.hash("Test1234!", 10),
      firstName: "Ada",
      lastName: "Lovelace",
      roleCode: "GERANT",
    });

    const created = await createStaff(
      new Request("http://localhost/api/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "salarie@example.com",
          password: "Test1234!",
          username: "salarie",
          lastName: "Durand",
          firstName: "Nina",
          roleCode: "SALARIE",
        }),
      })
    );
    expect(created.status).toBe(201);

    const list = await getStaff();
    const payload = await list.json();
    expect(payload.data.some((user: { email: string }) => user.email === "salarie@example.com")).toBe(
      true
    );
    expect(payload.data.every((user: { password?: string }) => user.password === undefined)).toBe(
      true
    );
  });
});
