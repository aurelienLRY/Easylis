import path from "path";

const ALLOWED_PREFIXES = ["avatars/", "branding/"] as const;

/**
 * Racine du stockage fichiers, hors du dossier `public`.
 */
export function getStorageRoot(): string {
  const configured = process.env.STORAGE_DIR?.trim();
  if (configured) {
    return path.resolve(configured);
  }
  return path.resolve(process.cwd(), "storage");
}

/**
 * Normalise un chemin relatif de média et refuse toute traversée de répertoire.
 */
export function normalizeMediaRelativePath(relativePath: string): string | null {
  const cleaned = relativePath.replaceAll("\\", "/").replace(/^\/+/, "");
  if (!cleaned || cleaned.includes("\0")) {
    return null;
  }

  const normalized = path.posix.normalize(cleaned);
  if (
    normalized.startsWith("..") ||
    normalized.includes("/../") ||
    path.isAbsolute(normalized)
  ) {
    return null;
  }

  const allowed = ALLOWED_PREFIXES.some((prefix) =>
    normalized.startsWith(prefix)
  );
  if (!allowed) {
    return null;
  }

  return normalized;
}

/**
 * Résout un chemin de média vers un fichier du stockage, ou null s'il est hors périmètre.
 */
export function resolveStorageFile(relativePath: string): string | null {
  const normalized = normalizeMediaRelativePath(relativePath);
  if (!normalized) {
    return null;
  }

  const root = getStorageRoot();
  const absolute = path.resolve(root, normalized);
  const relativeToRoot = path.relative(root, absolute);
  if (relativeToRoot.startsWith("..") || path.isAbsolute(relativeToRoot)) {
    return null;
  }

  return absolute;
}

/**
 * Construit l'URL API qui restitue un fichier stocké.
 */
export function toMediaUrl(relativePath: string): string {
  const normalized = normalizeMediaRelativePath(relativePath);
  if (!normalized) {
    return "/img/default-avatar.webp";
  }
  return `/api/media/${normalized}`;
}

/**
 * Type MIME d'un fichier image stocké.
 */
export function mediaContentType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".gif") return "image/gif";
  if (ext === ".webp") return "image/webp";
  if (ext === ".svg") return "image/svg+xml";
  return "application/octet-stream";
}
