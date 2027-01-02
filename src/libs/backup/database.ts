import mongoose from "mongoose";
import { connectDBOnce } from "@/libs/database/setting.mongoose";
import { serializeMongoValue } from "@/libs/backup/serialize";

export type RawDatabaseDump = {
  exportedAt: string;
  collections: Record<string, unknown[]>;
};

/**
 * Dump brut de toutes les collections, tel que stocké en base.
 * Les champs chiffrés restent chiffrés : c'est la copie de sauvegarde.
 */
export async function dumpRawDatabase(): Promise<RawDatabaseDump> {
  await connectDBOnce();
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("Base de données indisponible");
  }

  const collections = await db.listCollections().toArray();
  const dump: Record<string, unknown[]> = {};

  for (const collection of collections) {
    if (collection.name.startsWith("system.")) {
      continue;
    }
    const documents = await db.collection(collection.name).find({}).toArray();
    dump[collection.name] = documents.map((document) =>
      serializeMongoValue(document)
    ) as unknown[];
  }

  return {
    exportedAt: new Date().toISOString(),
    collections: dump,
  };
}
