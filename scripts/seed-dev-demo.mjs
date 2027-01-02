/**
 * Jeu de données local : compte salarié, activités, sessions, CA, historique N-1 / N-2,
 * pastilles de responsable, et tutos remis à zéro.
 *
 * Refuse toute URI qui n'est pas locale, pour ne jamais toucher Atlas.
 *
 * Usage :
 *   npm run dev:seed
 */
import { existsSync, readFileSync } from "node:fs";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import NextCrypto from "next-crypto";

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

function capitalizeFirstLetter(value) {
  return value.charAt(0).toUpperCase() + value.slice(1).toLocaleLowerCase();
}

function isLocalMongoUri(uri) {
  return /mongodb:\/\/(127\.0\.0\.1|localhost)[:/]/.test(uri);
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const uri = process.env.MONGODB_URI;
const encryptionKey = process.env.ENCRYPTION_KEY;
const employeeEmail = "salarie@example.com";
const employeePassword = "Test1234!";

if (!uri) {
  console.error("MONGODB_URI est obligatoire.");
  process.exit(1);
}

if (!isLocalMongoUri(uri)) {
  console.error("Ce seed est réservé à la base locale. URI refusée.");
  process.exit(1);
}

if (!encryptionKey) {
  console.error("ENCRYPTION_KEY est obligatoire.");
  process.exit(1);
}

const crypto = new NextCrypto(encryptionKey);

const userSchema = new mongoose.Schema(
  {
    firstName: String,
    lastName: String,
    email: { type: String, required: true, unique: true },
    phone: { type: String, default: null },
    avatar: { type: String, default: "/img/default-avatar.webp" },
    password: { type: String, required: true },
    username: { type: String, required: true },
    calendar: { type: Boolean, default: false },
    role: { type: mongoose.Schema.Types.ObjectId, default: null },
    roleCode: { type: String, default: "SALARIE" },
    completedTutorials: { type: [String], default: [] },
  },
  { timestamps: true }
);

const roleSchema = new mongoose.Schema({
  code: String,
  label: String,
  description: String,
});

const activitySchema = new mongoose.Schema({
  name: String,
  description: String,
  half_day: Boolean,
  full_day: Boolean,
  price_half_day: { standard: Number, reduced: Number, ACM: Number },
  price_full_day: { standard: Number, reduced: Number, ACM: Number },
  min_age: Number,
  max_OfPeople: Number,
  min_OfPeople: Number,
  duration: { half: String, full: String },
  required_equipment: String,
});

const spotSchema = new mongoose.Schema({
  name: String,
  description: String,
  practicedActivities: [{ activityName: String, activityId: mongoose.Schema.Types.ObjectId }],
  photo: String,
  gpsCoordinates: String,
  meetingPoint: { half_day: String, full_day: String },
});

const sessionSchema = new mongoose.Schema({
  status: String,
  date: Date,
  startTime: String,
  endTime: String,
  activity: String,
  spot: String,
  placesMax: Number,
  placesReserved: Number,
  type_formule: String,
  duration: String,
  handledByUserId: { type: String, default: null },
  handledBySource: { type: String, default: null },
});

const customerSchema = new mongoose.Schema({
  sessionId: String,
  date: Date,
  createdAt: Date,
  validatedAt: Date,
  canceledAt: Date,
  status: String,
  typeOfReservation: String,
  number_of_people: Number,
  last_name: String,
  first_names: String,
  email: String,
  phone: String,
  people_list: [
    {
      size: String,
      weight: String,
      price_applicable: Number,
      isReduced: Boolean,
    },
  ],
  price_applicable: Number,
  price_total: Number,
  tarification: String,
  privacyAcceptedAt: Date,
  privacyPolicyVersion: String,
  handledByUserId: { type: String, default: null },
  handledBySource: { type: String, default: null },
});

const User = mongoose.models.User || mongoose.model("User", userSchema);
const Role = mongoose.models.Role || mongoose.model("Role", roleSchema);
const Activity = mongoose.models.Activity || mongoose.model("Activity", activitySchema);
const Spot = mongoose.models.Spot || mongoose.model("Spot", spotSchema);
const Session = mongoose.models.Session || mongoose.model("Session", sessionSchema);
const CustomerSession =
  mongoose.models.CustomerSession || mongoose.model("CustomerSession", customerSchema);

async function encryptName(value) {
  return crypto.encrypt(capitalizeFirstLetter(value));
}

async function upsertActivity(data) {
  return Activity.findOneAndUpdate({ name: data.name }, data, {
    upsert: true,
    returnDocument: "after",
  });
}

async function upsertSpot(data) {
  return Spot.findOneAndUpdate({ name: data.name }, data, {
    upsert: true,
    returnDocument: "after",
  });
}

async function createCustomer(session, person, price, peopleCount, handler) {
  const people_list = [];
  for (let index = 0; index < peopleCount; index += 1) {
    people_list.push({
      size: await crypto.encrypt("170"),
      weight: await crypto.encrypt("65"),
      price_applicable: price,
      isReduced: false,
    });
  }

  await CustomerSession.create({
    sessionId: String(session._id),
    date: session.date,
    createdAt: new Date(),
    validatedAt: new Date(),
    canceledAt: null,
    status: "Validated",
    typeOfReservation: handler?.typeOfReservation || "ByCompany",
    handledBySource: handler?.handledBySource || null,
    handledByUserId: handler?.handledByUserId || null,
    number_of_people: peopleCount,
    last_name: await encryptName(person.lastName),
    first_names: await encryptName(person.firstName),
    email: await crypto.encrypt(person.email.toLowerCase()),
    phone: await crypto.encrypt(person.phone),
    people_list,
    price_applicable: price,
    price_total: price * peopleCount,
    tarification: "standard",
    privacyAcceptedAt: new Date(),
    privacyPolicyVersion: "demo",
  });
}

await mongoose.connect(uri);

await Role.updateOne(
  { code: "GERANT" },
  {
    $setOnInsert: {
      code: "GERANT",
      label: "Gérant",
      description: "Paramètres, équipe, RGPD et exploitation.",
    },
  },
  { upsert: true }
);
await Role.updateOne(
  { code: "SALARIE" },
  {
    $setOnInsert: {
      code: "SALARIE",
      label: "Salarié",
      description: "Exploitation quotidienne, sans administration.",
    },
  },
  { upsert: true }
);

const employeeRole = await Role.findOne({ code: "SALARIE" });
await User.findOneAndUpdate(
  { email: employeeEmail },
  {
    email: employeeEmail,
    username: "salarie",
    password: await bcrypt.hash(employeePassword, 10),
    firstName: await encryptName("Lea"),
    lastName: await encryptName("Martin"),
    role: employeeRole?._id || null,
    roleCode: "SALARIE",
    completedTutorials: [],
  },
  { upsert: true, returnDocument: "after" }
);

const canyoning = await upsertActivity({
  name: "Canyoning découverte",
  description: "Descente de canyon pour débutants, sauts et toboggans.",
  half_day: true,
  full_day: true,
  price_half_day: { standard: 45, reduced: 40, ACM: 35 },
  price_full_day: { standard: 70, reduced: 65, ACM: 55 },
  min_age: 10,
  max_OfPeople: 8,
  min_OfPeople: 3,
  duration: { half: "3h30", full: "6h00" },
  required_equipment: "Maillot, baskets fermées",
});

const viaFerrata = await upsertActivity({
  name: "Via ferrata",
  description: "Parcours aérien sécurisé, niveaux débutant et confirmé.",
  half_day: true,
  full_day: false,
  price_half_day: { standard: 50, reduced: 45, ACM: 40 },
  price_full_day: { standard: 0, reduced: 0, ACM: 0 },
  min_age: 12,
  max_OfPeople: 6,
  min_OfPeople: 2,
  duration: { half: "3h00", full: "" },
  required_equipment: "Chaussures de sport",
});

const canyonSpot = await upsertSpot({
  name: "Gorges du Banquet",
  description: "Site de canyoning.",
  practicedActivities: [
    { activityName: canyoning.name, activityId: canyoning._id },
  ],
  gpsCoordinates: "43.510228265845974, 2.4722576710777697",
  meetingPoint: {
    half_day: "43.512472385578945, 2.47865565751822",
    full_day: "43.51452648570767, 2.471510253488647",
  },
});

const ferrataSpot = await upsertSpot({
  name: "Rocher de luppé",
  description: "Site de via ferrata.",
  practicedActivities: [
    { activityName: viaFerrata.name, activityId: viaFerrata._id },
  ],
  gpsCoordinates: "43.6045, 1.4440",
  meetingPoint: {
    half_day: "43.6045, 1.4440",
    full_day: "43.6045, 1.4440",
  },
});

const demoActivityIds = [String(canyoning._id), String(viaFerrata._id)];
const previousSessions = await Session.find({ activity: { $in: demoActivityIds } });
const previousSessionIds = previousSessions.map((session) => String(session._id));
if (previousSessionIds.length > 0) {
  await CustomerSession.deleteMany({ sessionId: { $in: previousSessionIds } });
  await Session.deleteMany({ _id: { $in: previousSessions.map((session) => session._id) } });
}

const customers = [
  { firstName: "Camille", lastName: "Durand", email: "camille.durand@example.com", phone: "0601010101" },
  { firstName: "Noah", lastName: "Petit", email: "noah.petit@example.com", phone: "0602020202" },
  { firstName: "Ines", lastName: "Moreau", email: "ines.moreau@example.com", phone: "0603030303" },
  { firstName: "Hugo", lastName: "Bernard", email: "hugo.bernard@example.com", phone: "0604040404" },
];

const pastSessions = [
  { date: "2027-01-01T09:00:00", activity: canyoning, spot: canyonSpot, formule: "half_day", duration: "3h30", start: "09:00", end: "12:30", price: 45, people: 3 },
  { date: "2027-01-01T14:00:00", activity: viaFerrata, spot: ferrataSpot, formule: "half_day", duration: "3h00", start: "14:00", end: "17:00", price: 50, people: 2 },
  { date: "2027-01-01T08:00:00", activity: canyoning, spot: canyonSpot, formule: "full_day", duration: "6h00", start: "08:00", end: "14:00", price: 70, people: 4 },
  { date: "2027-01-01T10:00:00", activity: viaFerrata, spot: ferrataSpot, formule: "half_day", duration: "3h00", start: "10:00", end: "13:00", price: 50, people: 2 },
  { date: "2027-01-01T15:00:00", activity: canyoning, spot: canyonSpot, formule: "half_day", duration: "3h30", start: "15:00", end: "18:30", price: 45, people: 3 },
];

const currentSessions = [
  { date: "2027-01-04T09:00:00", activity: canyoning, spot: canyonSpot, formule: "half_day", duration: "3h30", start: "09:00", end: "12:30", price: 45, people: 2 },
  { date: "2027-01-07T14:00:00", activity: viaFerrata, spot: ferrataSpot, formule: "half_day", duration: "3h00", start: "14:00", end: "17:00", price: 50, people: 2 },
  { date: "2027-01-11T09:00:00", activity: canyoning, spot: canyonSpot, formule: "full_day", duration: "6h00", start: "09:00", end: "15:00", price: 70, people: 3 },
  { date: "2027-01-18T10:00:00", activity: viaFerrata, spot: ferrataSpot, formule: "half_day", duration: "3h00", start: "10:00", end: "13:00", price: 50, people: 1 },
];

const manager = await User.findOne({ roleCode: "GERANT" });
if (manager?._id) {
  await User.updateOne({ _id: manager._id }, { $set: { completedTutorials: [] } });
}
const employee = await User.findOne({ email: employeeEmail });
let handlerToggle = 0;

function nextHandler() {
  handlerToggle += 1;
  if (handlerToggle % 3 === 0) {
    return { handledBySource: "website", handledByUserId: null, typeOfReservation: "ByWeb" };
  }
  if (handlerToggle % 2 === 0 && employee?._id) {
    return {
      handledBySource: "user",
      handledByUserId: String(employee._id),
      typeOfReservation: "ByCompany",
    };
  }
  return {
    handledBySource: manager?._id ? "user" : null,
    handledByUserId: manager?._id ? String(manager._id) : null,
    typeOfReservation: "ByCompany",
  };
}

async function insertSession(entry, status) {
  const handler = nextHandler();
  const session = await Session.create({
    status,
    date: new Date(entry.date),
    startTime: entry.start,
    endTime: entry.end,
    activity: String(entry.activity._id),
    spot: String(entry.spot._id),
    placesMax: entry.activity.max_OfPeople,
    placesReserved: entry.people,
    type_formule: entry.formule,
    duration: entry.duration,
    handledBySource: handler.handledBySource,
    handledByUserId: handler.handledByUserId,
  });
  const person = customers[Math.abs(entry.date.length + entry.people) % customers.length];
  await createCustomer(session, person, entry.price, entry.people, handler);
  return session;
}

for (const entry of pastSessions) {
  await insertSession(entry, "Actif");
}
for (const entry of currentSessions) {
  await insertSession(entry, "Actif");
}

/** Sessions des années précédentes, pour comparer N-1 et N-2 dans les stats. */
const historicalSessions = [
  { date: "2026-01-01T09:00:00", activity: canyoning, spot: canyonSpot, formule: "half_day", duration: "3h30", start: "09:00", end: "12:30", price: 45, people: 2 },
  { date: "2026-01-04T09:00:00", activity: viaFerrata, spot: ferrataSpot, formule: "half_day", duration: "3h00", start: "09:00", end: "12:00", price: 50, people: 2 },
  { date: "2026-01-11T09:00:00", activity: canyoning, spot: canyonSpot, formule: "full_day", duration: "6h00", start: "08:00", end: "14:00", price: 70, people: 3 },
  { date: "2026-03-14T09:00:00", activity: viaFerrata, spot: ferrataSpot, formule: "half_day", duration: "3h00", start: "09:00", end: "12:00", price: 50, people: 3 },
  { date: "2026-06-20T09:00:00", activity: canyoning, spot: canyonSpot, formule: "half_day", duration: "3h30", start: "09:00", end: "12:30", price: 45, people: 4 },
  { date: "2026-09-12T09:00:00", activity: viaFerrata, spot: ferrataSpot, formule: "half_day", duration: "3h00", start: "14:00", end: "17:00", price: 50, people: 2 },
  { date: "2025-01-01T09:00:00", activity: canyoning, spot: canyonSpot, formule: "half_day", duration: "3h30", start: "09:00", end: "12:30", price: 45, people: 2 },
  { date: "2025-01-07T14:00:00", activity: viaFerrata, spot: ferrataSpot, formule: "half_day", duration: "3h00", start: "14:00", end: "17:00", price: 50, people: 1 },
  { date: "2025-04-18T09:00:00", activity: canyoning, spot: canyonSpot, formule: "full_day", duration: "6h00", start: "08:00", end: "14:00", price: 70, people: 2 },
  { date: "2025-08-09T09:00:00", activity: viaFerrata, spot: ferrataSpot, formule: "half_day", duration: "3h00", start: "09:00", end: "12:00", price: 50, people: 2 },
];

for (const entry of historicalSessions) {
  await insertSession(entry, "Actif");
}

const pastCount = pastSessions.length;
const currentCount = currentSessions.length;
console.log(`Compte salarié prêt : ${employeeEmail}`);
console.log(`Activités : 2`);
console.log(`Sessions passées : ${pastCount}`);
console.log(`Sessions en cours : ${currentCount}`);
console.log(`Sessions 2026 (N-1) : 6`);
console.log(`Sessions 2025 (N-2) : 4`);

await mongoose.disconnect();
