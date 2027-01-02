import { afterAll, beforeAll, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import bcrypt from "bcryptjs";
import { User } from "@/libs/database/models/User.model";
import { CustomerSession } from "@/libs/database/models/CustomerSession.model";

/**
 * Vérifie le vrai modèle User et le chiffrement CustomerSession
 * sur une base Mongo isolée.
 */
describe("modèles et chiffrement", () => {
  let mongo: MongoMemoryServer;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri(), { dbName: "easylis_test" });
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  it("crée un utilisateur réel, déchiffre le profil et valide bcrypt", async () => {
    const password = "Test1234!";
    await User.create({
      email: "zoe@example.com",
      username: "testeur",
      password: await bcrypt.hash(password, 10),
      firstName: "zoe",
      lastName: "martin",
    });

    const found = await User.findOne({ email: "zoe@example.com" });
    expect(found).toBeTruthy();
    expect(found!.firstName).toBe("Zoe");
    expect(found!.lastName).toBe("Martin");
    expect(await bcrypt.compare(password, found!.password)).toBe(true);

    const raw = await mongoose.connection.collection("users").findOne({
      email: "zoe@example.com",
    });
    expect(raw?.firstName).not.toBe("Zoe");
  });

  it("chiffre les données personnelles d'une réservation", async () => {
    await CustomerSession.create({
      sessionId: "session-test",
      date: new Date(),
      createdAt: new Date(),
      status: "Waiting",
      number_of_people: 1,
      last_name: "dupont",
      first_names: "alice",
      email: "Alice@Example.com",
      phone: "0600000000",
      people_list: [
        {
          size: "M",
          weight: "70",
          price_applicable: 40,
          isReduced: false,
        },
      ],
      price_applicable: 40,
      price_total: 40,
      tarification: "standard",
    });

    const found = await CustomerSession.findOne({ sessionId: "session-test" });
    expect(found?.last_name).toBe("Dupont");
    expect(found?.first_names).toBe("Alice");
    expect(found?.email).toBe("alice@example.com");
    expect(found?.phone).toBe("0600000000");

    const raw = await mongoose.connection
      .collection("customersessions")
      .findOne({ sessionId: "session-test" });
    expect(raw?.email).not.toBe("alice@example.com");
    expect(raw?.last_name).not.toBe("Dupont");
    expect(raw?.people_list?.[0]?.size).not.toBe("M");
    expect(found?.people_list?.[0]?.size).toBe("M");
    expect(found?.people_list?.[0]?.weight).toBe("70");
  });
});

