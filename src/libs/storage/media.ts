import fs from "fs";
import path from "path";
import {
  getStorageRoot,
  mediaContentType,
  resolveStorageFile,
} from "@/libs/storage/paths";
import {
  deletePersistedMediaFile,
  persistMediaFile,
  readPersistedMediaFile,
} from "@/libs/storage/persist";

/**
 * Crée un sous-dossier du stockage s'il n'existe pas.
 */
export async function ensureStorageDir(relativeDir: string): Promise<string> {
  const directory = path.join(getStorageRoot(), relativeDir);
  await fs.promises.mkdir(directory, { recursive: true });
  return directory;
}

/**
 * Écrit un fichier sur le disque, puis en conserve une copie durable en base.
 */
export async function writeStorageFile(
  relativePath: string,
  buffer: Buffer
): Promise<string> {
  const absolute = resolveStorageFile(relativePath);
  if (!absolute) {
    throw new Error("Chemin de stockage invalide");
  }
  await fs.promises.mkdir(path.dirname(absolute), { recursive: true });
  await fs.promises.writeFile(absolute, buffer);
  await persistMediaFile(relativePath.replaceAll("\\", "/"), buffer);
  return relativePath.replaceAll("\\", "/");
}

/**
 * Supprime un fichier du disque et sa copie durable.
 */
export async function deleteStorageFile(relativePath: string): Promise<void> {
  const absolute = resolveStorageFile(relativePath);
  if (absolute) {
    try {
      await fs.promises.unlink(absolute);
    } catch {
      /* fichier déjà absent */
    }
  }

  const normalized = relativePath.replaceAll("\\", "/");
  if (resolveStorageFile(normalized)) {
    await deletePersistedMediaFile(normalized);
  }
}

/**
 * Lit un fichier média et son type MIME.
 * Si le disque a été vidé, le fichier est relu en base puis réécrit localement.
 */
export async function readMediaFile(relativePath: string): Promise<{
  buffer: Buffer;
  contentType: string;
} | null> {
  const absolute = resolveStorageFile(relativePath);
  if (!absolute) {
    return null;
  }

  try {
    const buffer = await fs.promises.readFile(absolute);
    // Les fichiers déjà présents sur le disque sont recopiés en base au premier accès.
    try {
      const persisted = await readPersistedMediaFile(relativePath);
      if (!persisted) {
        await persistMediaFile(relativePath, buffer);
      }
    } catch {
      /* la restitution disque reste possible si la base est indisponible */
    }
    return { buffer, contentType: mediaContentType(absolute) };
  } catch {
    const persisted = await readPersistedMediaFile(relativePath);
    if (!persisted) {
      return null;
    }

    try {
      await fs.promises.mkdir(path.dirname(absolute), { recursive: true });
      await fs.promises.writeFile(absolute, persisted.buffer);
    } catch {
      /* la restitution reste possible même si le disque est en lecture seule */
    }

    return persisted;
  }
}
