import { readdir, readFile, stat } from "fs/promises";
import path from "path";
import { getStorageRoot, normalizeMediaRelativePath } from "@/libs/storage/paths";
import { listPersistedMediaFiles } from "@/libs/storage/persist";

export type StorageBackupFile = {
  relativePath: string;
  data: Buffer;
};

async function walk(directory: string, files: string[]): Promise<void> {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await walk(absolute, files);
      continue;
    }
    if (entry.isFile()) {
      files.push(absolute);
    }
  }
}

/**
 * Liste les avatars et le logo, depuis le disque puis depuis la copie en base.
 */
export async function listStorageBackupFiles(): Promise<StorageBackupFile[]> {
  const root = getStorageRoot();
  const absoluteFiles: string[] = [];
  try {
    const info = await stat(root);
    if (info.isDirectory()) {
      await walk(root, absoluteFiles);
    }
  } catch {
    /* le dossier local peut manquer après un redéploiement */
  }

  const files = new Map<string, StorageBackupFile>();
  for (const absolute of absoluteFiles) {
    const relativePath = path.relative(root, absolute).replaceAll("\\", "/");
    if (!normalizeMediaRelativePath(relativePath)) {
      continue;
    }
    files.set(relativePath, {
      relativePath,
      data: await readFile(absolute),
    });
  }

  try {
    const persisted = await listPersistedMediaFiles();
    for (const item of persisted) {
      if (!files.has(item.relativePath) && normalizeMediaRelativePath(item.relativePath)) {
        files.set(item.relativePath, item);
      }
    }
  } catch {
    /* la sauvegarde disque reste possible si la base est indisponible */
  }

  return Array.from(files.values());
}
