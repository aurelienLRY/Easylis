/**
 * Construit l'URL affichable d'un avatar, y compris les anciens chemins `public/`.
 */
export function resolveAvatarSrc(avatar?: string | null): string {
  if (!avatar) {
    return "/img/default-avatar.webp";
  }

  if (avatar.startsWith("/api/media/") || avatar.startsWith("/img/")) {
    return avatar;
  }

  if (avatar.startsWith("avatars/") || avatar.startsWith("branding/")) {
    return `/api/media/${avatar}`;
  }

  if (avatar.startsWith("img/")) {
    return `/${avatar}`;
  }

  if (avatar.startsWith("/")) {
    return avatar;
  }

  return `/${avatar}`;
}
