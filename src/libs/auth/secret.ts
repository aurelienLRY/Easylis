/**
 * Secret JWT partagé par NextAuth et le proxy du dashboard.
 * NextAuth v4 signe avec NEXTAUTH_SECRET, sinon un hash instable.
 * AUTH_SECRET est accepté en repli (généré par `npx auth`).
 */
export function getAuthSecret(): string | undefined {
  const nextAuthSecret = process.env.NEXTAUTH_SECRET?.trim();
  if (nextAuthSecret) {
    return nextAuthSecret;
  }

  const authSecret = process.env.AUTH_SECRET?.trim();
  return authSecret || undefined;
}

/**
 * NextAuth préfixe `https://` dès que NEXTAUTH_URL n'a pas de schéma.
 * Dans ce cas les cookies de session prennent le préfixe `__Secure-`.
 */
export function usesSecureAuthCookies(): boolean {
  const rawUrl = process.env.NEXTAUTH_URL?.trim();
  if (!rawUrl) {
    return Boolean(process.env.VERCEL);
  }

  const url = rawUrl.replace(/^['"]+|['"]+$/g, "");
  const normalized = url.startsWith("http") ? url : `https://${url}`;
  return normalized.startsWith("https://");
}
