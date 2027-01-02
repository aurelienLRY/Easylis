import { afterAll, beforeAll, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import bcrypt from "bcryptjs";
import { User } from "@/libs/database/models/User.model";
import { Role } from "@/libs/database/models/Role.model";
import { AppSettings } from "@/libs/database/models/AppSettings.model";
import {
  ensureUserRoles,
  getAppSettings,
  saveAppSettings,
} from "@/libs/settings/appSettings";

describe("installation, paramètres et rôles", () => {
  let mongo: MongoMemoryServer;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  it("n'est pas installée tant qu'aucun compte n'existe", async () => {
    const settings = await getAppSettings();
    expect(settings.installed).toBe(false);
  });

  it("bootstrap un déploiement déjà pourvu de comptes", async () => {
    await User.create({
      email: "gerant@example.com",
      username: "gerant",
      password: await bcrypt.hash("Test1234!", 10),
      firstName: "Ada",
      lastName: "Lovelace",
    });
    await User.create({
      email: "salarie@example.com",
      username: "salarie",
      password: await bcrypt.hash("Test1234!", 10),
      firstName: "Alan",
      lastName: "Turing",
    });

    const settings = await getAppSettings();
    expect(settings.installed).toBe(true);

    await ensureUserRoles();
    const manager = await User.findOne({ email: "gerant@example.com" });
    const employee = await User.findOne({ email: "salarie@example.com" });
    expect(manager?.roleCode).toBe("GERANT");
    expect(employee?.roleCode).toBe("SALARIE");

    const roles = await Role.find();
    expect(roles.map((role) => role.code).sort()).toEqual(["GERANT", "SALARIE"]);
  });

  it("enregistre l'identité de l'exploitant", async () => {
    const saved = await saveAppSettings({
      companyName: "Client Demo",
      address: "10 rue des Tests",
      siret: "12345678900011",
      email: "contact@client-demo.test",
      brandName: "DemoLis",
    });
    expect(saved.companyName).toBe("Client Demo");
    const stored = await AppSettings.findOne({ key: "app" });
    expect(stored?.siret).toBe("12345678900011");
  });
});
