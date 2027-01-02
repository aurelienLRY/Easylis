/**
 * Ajoute des clés VAPID locales si elles manquent.
 * N'affiche jamais les clés.
 */
import { existsSync, readFileSync, appendFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const webpush = require("web-push");

const files = [".env.local", ".env"];

function hasVapid(filePath) {
  if (!existsSync(filePath)) return false;
  return /^VAPID_PUBLIC_KEY=/m.test(readFileSync(filePath, "utf8"));
}

const missing = files.filter((file) => existsSync(file) && !hasVapid(file));
if (missing.length === 0) {
  console.log("Clés VAPID déjà présentes, ou aucun fichier env local.");
  process.exit(0);
}

const keys = webpush.generateVAPIDKeys();
const block = [
  "",
  "# Notifications push (générées localement, ne pas commiter)",
  `VAPID_PUBLIC_KEY=${keys.publicKey}`,
  `VAPID_PRIVATE_KEY=${keys.privateKey}`,
  "VAPID_SUBJECT=mailto:notifications@easylis.local",
  "",
].join("\n");

for (const file of missing) {
  appendFileSync(file, block);
  console.log(`Clés VAPID ajoutées dans ${file}.`);
}
