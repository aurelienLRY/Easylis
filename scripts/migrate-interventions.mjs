/**
 * Migration idempotente du suivi des interventions.
 *
 * Ajoute les index du journal et reprend les réservations venues du site web.
 * Refuse toute URI non locale, pour ne jamais toucher Atlas depuis ce poste.
 *
 * Usage :
 *   npm run db:migrate-interventions
 */
import { existsSync, readFileSync } from "node:fs";
import mongoose from "mongoose";

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  const content = readFileSync(filePath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;
    const key = trimmed.slice(0, separator);
    let value = trimmed.slice(separator + 1);
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

function isLocalMongoUri(uri) {
  return /mongodb:\/\/(127\.0\.0\.1|localhost)[:/]/.test(uri);
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI est obligatoire.");
  process.exit(1);
}
if (!isLocalMongoUri(uri)) {
  console.error("Cette migration locale refuse une URI distante.");
  process.exit(1);
}

await mongoose.connect(uri);
const db = mongoose.connection.db;

await db.collection("interventionlogs").createIndex({ targetType: 1 });
await db.collection("interventionlogs").createIndex({ targetId: 1 });
await db.collection("interventionlogs").createIndex({ sessionId: 1 });
await db.collection("interventionlogs").createIndex({ actorUserId: 1 });

const bookings = await db.collection("customersessions").updateMany(
  {
    typeOfReservation: "ByWeb",
    $or: [{ handledBySource: { $exists: false } }, { handledBySource: null }],
  },
  { $set: { handledBySource: "website", handledByUserId: null } }
);

const webSessionIds = await db
  .collection("customersessions")
  .distinct("sessionId", { typeOfReservation: "ByWeb" });

const sessions = await db.collection("sessions").updateMany(
  {
    _id: {
      $in: webSessionIds
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
        .map((id) => new mongoose.Types.ObjectId(id)),
    },
    $or: [{ handledBySource: { $exists: false } }, { handledBySource: null }],
  },
  { $set: { handledBySource: "website", handledByUserId: null } }
);

console.log(
  `Migration terminée. Réservations web : ${bookings.modifiedCount}. Sessions web : ${sessions.modifiedCount}.`
);

await mongoose.disconnect();
