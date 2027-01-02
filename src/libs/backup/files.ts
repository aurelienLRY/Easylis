import { readdir, readFile, stat } from "fs/promises";
import path from "path";
import { getStorageRoot, normalizeMediaRelativePath } from "@/libs/storage/paths";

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
 * Liste les fichiers locaux d'avatars et de logo, hors `public`.
 */
export async function listStorageBackupFiles(): Promise<StorageBackupFile[]> {
  const root = getStorageRoot();
  try {
    const info = await stat(root);
    if (!info.isDirectory()) {
      return [];
    }
  } catch {
    return [];
  }

  const absoluteFiles: string[] = [];
  await walk(root, absoluteFiles);

  const files: StorageBackupFile[] = [];
  for (const absolute of absoluteFiles) {
    const relativePath = path.relative(root, absolute).replaceAll("\\", "/");
    if (!normalizeMediaRelativePath(relativePath)) {
      continue;
    }
    files.push({
      relativePath,
      data: await readFile(absolute),
    });
  }

  return files;
}
