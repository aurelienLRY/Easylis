import { afterAll, beforeAll, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { POST as install } from "@/app/api/install/route";
import { GET as installStatus } from "@/app/api/public/install-status/route";
import { GET as branding } from "@/app/api/public/branding/route";
import { User } from "@/libs/database/models/User.model";
import { getDataController } from "@/libs/rgpd/controller";

const validInstall = {
  brandName: "DemoLis",
  companyName: "Client Demo",
  email: "contact@client-demo.test",
  phone: "0102030405",
  address: "10 rue des Tests",
  siret: "12345678900011",
  dpoEmail: "dpo@client-demo.test",
  adminEmail: "gerant@client-demo.test",
  adminPassword: "Test1234!",
  adminUsername: "gerant",
  adminLastName: "Martin",
  adminFirstName: "Lea",
};

describe("API de première installation", () => {
  let mongo: MongoMemoryServer;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  it("signale une application non installée", async () => {
    const response = await installStatus();
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.data.installed).toBe(false);
  });

  it("refuse une installation incomplète", async () => {
    const response = await install(
      new Request("http://localhost/api/install", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName: "Client Demo" }),
      })
    );
    expect(response.status).toBe(400);
  });

  it("refuse un mot de passe trop court", async () => {
    const response = await install(
      new Request("http://localhost/api/install", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...validInstall, adminPassword: "court" }),
      })
    );
    expect(response.status).toBe(400);
  });

  it("crée le gérant, enregistre l'identité et alimente les mentions légales", async () => {
    const response = await install(
      new Request("http://localhost/api/install", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validInstall),
      })
    );
    expect(response.status).toBe(201);

    const manager = await User.findOne({ email: validInstall.adminEmail });
    expect(manager?.roleCode).toBe("GERANT");
    expect(manager?.firstName).toBe("Lea");

    const status = await (await installStatus()).json();
    expect(status.data.installed).toBe(true);

    const brand = await (await branding()).json();
    expect(brand.data.brandName).toBe("DemoLis");
    expect(brand.data.companyName).toBe("Client Demo");
    expect(brand.data.email).toBe("contact@client-demo.test");

    const controller = await getDataController();
    expect(controller.name).toBe("Client Demo");
    expect(controller.siret).toBe("12345678900011");
    expect(controller.address).toBe("10 rue des Tests");
  });

  it("refuse une seconde installation", async () => {
    const response = await install(
      new Request("http://localhost/api/install", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validInstall),
      })
    );
    expect(response.status).toBe(409);
  });
});
