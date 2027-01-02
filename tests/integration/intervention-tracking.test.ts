import { afterAll, beforeAll, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import bcrypt from "bcryptjs";
import { connectDBOnce } from "@/libs/database/setting.mongoose";
import { User } from "@/libs/database/models/User.model";
import { Session } from "@/libs/database/models/Session.model";
import { CustomerSession } from "@/libs/database/models/CustomerSession.model";
import { InterventionLog } from "@/libs/database/models/InterventionLog.model";
import {
  migrateInterventionTracking,
  recordIntervention,
  resolveHandlerBadge,
} from "@/libs/interventions/tracking";

describe("suivi des interventions", () => {
  let mongo: MongoMemoryServer;

  beforeAll(async () => {
    process.env.ENCRYPTION_KEY =
      process.env.ENCRYPTION_KEY || "12345678901234567890123456789012";
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
    await connectDBOnce();
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  it("enregistre l'intervention et le responsable, sans verrouiller la suite", async () => {
    const user = await User.create({
      email: "ada@example.com",
      username: "ada",
      password: await bcrypt.hash("Test1234!", 10),
      firstName: "Ada",
      lastName: "Lovelace",
    });
    const session = await Session.create({
      status: "Pending",
      date: new Date("2027-02-01"),
      startTime: "09:00",
      endTime: "12:00",
      activity: "activity-1",
      spot: "spot-1",
      placesMax: 8,
      placesReserved: 0,
      type_formule: "half_day",
      duration: "3h",
    });

    await recordIntervention({
      targetType: "session",
      targetId: String(session._id),
      sessionId: String(session._id),
      action: "created",
      actorType: "user",
      actorUserId: String(user._id),
    });

    const stored = await Session.findById(session._id);
    expect(stored?.handledByUserId).toBe(String(user._id));
    expect(stored?.handledBySource).toBe("user");

    const logs = await InterventionLog.find({ sessionId: String(session._id) });
    expect(logs).toHaveLength(1);

    const handler = await resolveHandlerBadge({
      handledBySource: "user",
      handledByUserId: String(user._id),
    });
    expect(handler?.displayName).toBe("Ada Lovelace");
    expect(handler?.initials).toBe("AL");
  });

  it("reprend les anciennes réservations du site web", async () => {
    const session = await Session.create({
      status: "Pending",
      date: new Date("2027-03-01"),
      startTime: "09:00",
      endTime: "12:00",
      activity: "activity-1",
      spot: "spot-1",
      placesMax: 8,
      placesReserved: 1,
      type_formule: "half_day",
      duration: "3h",
    });
    await CustomerSession.create({
      sessionId: String(session._id),
      date: new Date("2027-03-01"),
      createdAt: new Date(),
      status: "Waiting",
      typeOfReservation: "ByWeb",
      number_of_people: 1,
      last_name: "Martin",
      first_names: "Lea",
      email: "lea@example.com",
      phone: "0600000000",
      people_list: [
        { size: "M", weight: "60", price_applicable: 40, isReduced: false },
      ],
      price_applicable: 40,
      price_total: 40,
      tarification: "standard",
    });

    const result = await migrateInterventionTracking();
    expect(result.bookingsUpdated).toBeGreaterThan(0);

    const booking = await CustomerSession.findOne({
      sessionId: String(session._id),
    });
    expect(booking?.handledBySource).toBe("website");
  });
});
