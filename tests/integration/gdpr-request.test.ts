import { afterAll, beforeAll, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { GdprRequest } from "@/libs/database/models/GdprRequest.model";
import { GDPR_RESPONSE_DAYS } from "@/libs/rgpd/constants";

describe("demandes RGPD", () => {
  let mongo: MongoMemoryServer;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri(), { dbName: "easylis_test" });
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  it("enregistre une demande chiffrée et la restitue en clair", async () => {
    const dueAt = new Date();
    dueAt.setDate(dueAt.getDate() + GDPR_RESPONSE_DAYS);

    await GdprRequest.create({
      email: "client@example.com",
      requestType: "access",
      status: "pending",
      message: "Je souhaite une copie de mes données",
      dueAt,
    });

    const found = await GdprRequest.findOne({ emailHash: { $exists: true } });
    expect(found?.email).toBe("client@example.com");
    expect(found?.message).toBe("Je souhaite une copie de mes données");
    expect(found?.status).toBe("pending");

    const raw = await mongoose.connection.collection("gdprrequests").findOne({});
    expect(raw?.email).not.toBe("client@example.com");
  });
});
