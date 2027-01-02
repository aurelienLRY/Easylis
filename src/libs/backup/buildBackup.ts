import { dumpRawDatabase } from "@/libs/backup/database";
import { listStorageBackupFiles } from "@/libs/backup/files";
import { toJsonBuffer } from "@/libs/backup/serialize";
import { createZip } from "@/libs/backup/zip";

/**
 * Archive ZIP : dump Mongo brut + fichiers avatars/logo.
 */
export async function buildBackupArchive(): Promise<{
  filename: string;
  buffer: Buffer;
}> {
  const database = await dumpRawDatabase();
  const files = await listStorageBackupFiles();
  const stamp = database.exportedAt.slice(0, 10);

  const entries = [
    {
      name: "LISEZMOI.txt",
      data: Buffer.from(
        [
          "Sauvegarde Easylis",
          `Date : ${database.exportedAt}`,
          "",
          "database/ : collections MongoDB telles que stockées.",
          "files/ : avatars et logo hors public.",
          "Les photos de session restent sur le stockage externe déjà configuré.",
          "Ce fichier contient des données personnelles et des empreintes de mots de passe.",
          "Conservez-le hors ligne, avec un accès limité au gérant.",
          "",
        ].join("\n"),
        "utf8"
      ),
    },
    {
      name: "manifest.json",
      data: toJsonBuffer({
        exportedAt: database.exportedAt,
        collections: Object.fromEntries(
          Object.entries(database.collections).map(([name, docs]) => [
            name,
            docs.length,
          ])
        ),
        files: files.map((file) => file.relativePath),
      }),
    },
    {
      name: "database/dump.json",
      data: toJsonBuffer(database),
    },
    ...files.map((file) => ({
      name: `files/${file.relativePath}`,
      data: file.data,
    })),
  ];

  return {
    filename: `easylis-sauvegarde-${stamp}.zip`,
    buffer: createZip(entries),
  };
}
