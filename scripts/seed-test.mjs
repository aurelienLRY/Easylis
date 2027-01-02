/**
 * Seed de l'environnement de test.
 *
 * Crée un utilisateur de démonstration dans la base pointée par MONGODB_URI.
 * Les prénom / nom sont chiffrés comme le modèle User de l'application.
 *
 * Usage :
 *   npm run test:seed
 */
import { existsSync, readFileSync } from "node:fs";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import NextCrypto from "next-crypto";

/**
 * Charge un fichier .env simple (clé=valeur) sans écraser les variables déjà définies.
 * @param {string} filePath
 */
function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  const content = readFileSync(filePath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;
    const key = trimmed.slice(0, separator);
    const value = trimmed.slice(separator + 1);
    if (!process.env[key]) process.env[key] = value;
  }
}

/**
 * Capitalise la première lettre, comme le hook User avant chiffrement.
 * @param {string} value
 * @returns {string}
 */
function capitalizeFirstLetter(value) {
  return value.charAt(0).toUpperCase() + value.slice(1).toLocaleLowerCase();
}

loadEnvFile(".env.test");
loadEnvFile(".env.test.example");

const uri = process.env.MONGODB_URI;
const encryptionKey = process.env.ENCRYPTION_KEY;
const email = process.env.TEST_USER_EMAIL || "zoe@example.com";
const password = process.env.TEST_USER_PASSWORD || "Test1234!";
const username = process.env.TEST_USER_USERNAME || "testeur";

if (!uri) {
  console.error("MONGODB_URI est obligatoire pour le seed de test.");
  process.exit(1);
}

if (!encryptionKey) {
  console.error("ENCRYPTION_KEY est obligatoire pour le seed de test.");
  process.exit(1);
}

const crypto = new NextCrypto(encryptionKey);

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, default: "Test" },
    lastName: { type: String, default: "Easylis" },
    email: { type: String, required: true, unique: true },
    phone: { type: String, default: null },
    avatar: { type: String, default: "/img/default-avatar.webp" },
    password: { type: String, required: true },
    username: { type: String, required: true },
    calendar: { type: Boolean, default: false },
    tokenCalendar: { type: String, default: null },
    tokenRefreshCalendar: { type: String, default: null },
    roleCode: { type: String, default: "GERANT" },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", userSchema);

await mongoose.connect(uri);

const hashedPassword = await bcrypt.hash(password, 10);
const firstName = await crypto.encrypt(capitalizeFirstLetter("Test"));
const lastName = await crypto.encrypt(capitalizeFirstLetter("Easylis"));

await User.findOneAndUpdate(
  { email },
  {
    email,
    username,
    password: hashedPassword,
    firstName,
    lastName,
    roleCode: "GERANT",
  },
  { upsert: true, returnDocument: "after" }
);

console.log(`Utilisateur de test prêt : ${email}`);
await mongoose.disconnect();
