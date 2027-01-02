import { afterAll, beforeAll, describe, expect, it } from "vitest";
import mongoose, { Schema } from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import bcrypt from "bcryptjs";

/**
 * Vérifie qu'un environnement Mongo isolé permet de créer un utilisateur
 * et de valider un mot de passe, sans toucher à la base de production.
 */
describe("environnement de test MongoDB", () => {
  let mongo: MongoMemoryServer;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri(), { dbName: "easylis_test" });
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  it("crée un utilisateur de test et vérifie le mot de passe", async () => {
    const User =
      mongoose.models.TestUser ||
      mongoose.model(
        "TestUser",
        new Schema({
          email: { type: String, required: true, unique: true },
          password: { type: String, required: true },
          username: { type: String, required: true },
        })
      );

    const password = "Test1234!";
    await User.create({
      email: "zoe@example.com",
      username: "testeur",
      password: await bcrypt.hash(password, 10),
    });

    const found = await User.findOne({ email: "zoe@example.com" });
    expect(found).toBeTruthy();
    expect(await bcrypt.compare(password, found!.password)).toBe(true);
    expect(await bcrypt.compare("mauvais", found!.password)).toBe(false);
  });
});
