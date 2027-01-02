import fs from "fs";
import path from "path";
import {
  getStorageRoot,
  mediaContentType,
  resolveStorageFile,
} from "@/libs/storage/paths";

/**
 * Crée un sous-dossier du stockage s'il n'existe pas.
 */
export async function ensureStorageDir(relativeDir: string): Promise<string> {
  const directory = path.join(getStorageRoot(), relativeDir);
  await fs.promises.mkdir(directory, { recursive: true });
  return directory;
}

/**
 * Écrit un fichier dans le stockage privé.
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
  return relativePath.replaceAll("\\", "/");
}

/**
 * Supprime un fichier du stockage s'il existe.
 */
export async function deleteStorageFile(relativePath: string): Promise<void> {
  const absolute = resolveStorageFile(relativePath);
  if (!absolute) {
    return;
  }
  try {
    await fs.promises.unlink(absolute);
  } catch {
    /* fichier déjà absent */
  }
}

/**
 * Lit un fichier média et son type MIME.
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
    return { buffer, contentType: mediaContentType(absolute) };
  } catch {
    return null;
  }
}
