/**
 * Base Mongo locale persistante pour le développement.
 *
 * N'utilise ni Atlas ni Docker. Les données restent dans `.data/mongo-dev`.
 * La production continue d'utiliser le `MONGODB_URI` fourni par l'hébergeur.
 *
 * Usage :
 *   npm run dev:db
 */
import { mkdirSync } from "node:fs";
import path from "node:path";
import { MongoMemoryServer } from "mongodb-memory-server";

const PORT = Number(process.env.DEV_DB_PORT || 27017);
const DB_NAME = process.env.DEV_DB_NAME || "easylis_dev";
const dbPath = path.resolve(process.cwd(), ".data", "mongo-dev");

mkdirSync(dbPath, { recursive: true });

const mongod = await MongoMemoryServer.create({
  instance: {
    port: PORT,
    dbName: DB_NAME,
    dbPath,
    storageEngine: "wiredTiger",
  },
});

const uri = mongod.getUri(DB_NAME);
console.log(`Mongo développement prêt : ${uri}`);
console.log("Laissez ce processus ouvert pendant `npm run dev`.");
console.log("Arrêt : Ctrl+C");

const shutdown = async () => {
  await mongod.stop({ doCleanup: false, force: false });
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
