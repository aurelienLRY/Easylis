import { connectDBOnce } from "@/libs/database/setting.mongoose";
import { MediaFile } from "@/libs/database/models/MediaFile.model";
import { mediaContentType } from "@/libs/storage/paths";

/**
 * Convertit une valeur Mongo (Buffer ou BSON Binary) en Buffer Node.
 */
function toMediaBuffer(data: unknown): Buffer | null {
  if (!data) {
    return null;
  }
  if (Buffer.isBuffer(data)) {
    return data;
  }
  if (data instanceof Uint8Array) {
    return Buffer.from(data);
  }

  const binary = data as {
    buffer?: Uint8Array;
    value?: (asRaw?: boolean) => Buffer | Uint8Array | string;
  };
  if (typeof binary.value === "function") {
    const raw = binary.value(true);
    if (typeof raw === "string") {
      return Buffer.from(raw);
    }
    return Buffer.from(raw);
  }
  if (binary.buffer) {
    return Buffer.from(binary.buffer);
  }
  return null;
}

/**
 * Enregistre le fichier en base pour le retrouver après un redéploiement.
 */
export async function persistMediaFile(
  relativePath: string,
  buffer: Buffer
): Promise<void> {
  await connectDBOnce();
  await MediaFile.findOneAndUpdate(
    { relativePath },
    {
      relativePath,
      contentType: mediaContentType(relativePath),
      data: buffer,
    },
    { upsert: true }
  );
}

/**
 * Relit un média conservé en base, ou null s'il n'existe pas.
 */
export async function readPersistedMediaFile(relativePath: string): Promise<{
  buffer: Buffer;
  contentType: string;
} | null> {
  await connectDBOnce();
  const stored = await MediaFile.findOne({ relativePath }).lean<{
    data?: unknown;
    contentType?: string;
  } | null>();
  const buffer = toMediaBuffer(stored?.data);
  if (!buffer) {
    return null;
  }

  return {
    buffer,
    contentType: stored?.contentType || mediaContentType(relativePath),
  };
}

/**
 * Retire la copie durable d'un média.
 */
export async function deletePersistedMediaFile(
  relativePath: string
): Promise<void> {
  await connectDBOnce();
  await MediaFile.deleteOne({ relativePath });
}

/**
 * Liste les médias conservés en base, pour la sauvegarde.
 */
export async function listPersistedMediaFiles(): Promise<
  Array<{ relativePath: string; data: Buffer }>
> {
  await connectDBOnce();
  const stored = await MediaFile.find().lean<
    Array<{ relativePath: string; data: unknown }>
  >();
  return stored
    .map((item) => {
      const data = toMediaBuffer(item.data);
      if (!data) {
        return null;
      }
      return { relativePath: item.relativePath, data };
    })
    .filter((item): item is { relativePath: string; data: Buffer } => item !== null);
}
