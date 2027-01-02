import { createHash } from "crypto";
import { crypto } from "@/utils/crypto.utils";

/**
 * Chiffre une valeur si elle est présente.
 * @param value - Texte en clair
 */
export async function encryptValue(
  value?: string | null
): Promise<string | null | undefined> {
  if (value === undefined) return undefined;
  if (value === null || value === "") return value;
  return crypto.encrypt(value);
}

/**
 * Déchiffre une valeur. Si le texte est encore en clair (données historiques), le renvoie tel quel.
 * @param value - Texte chiffré ou historique
 */
export async function decryptValue(
  value?: string | null
): Promise<string | null | undefined> {
  if (value === undefined) return undefined;
  if (value === null || value === "") return value;
  try {
    const decrypted = await crypto.decrypt(value);
    return decrypted ?? value;
  } catch {
    return value;
  }
}

/**
 * Empreinte stable d'un email pour la recherche sans stocker l'email en clair.
 * @param email - Adresse email
 */
export function hashEmail(email: string): string {
  const pepper = process.env.ENCRYPTION_KEY || "easylis-email-hash";
  return createHash("sha256")
    .update(`${pepper}:${email.trim().toLowerCase()}`)
    .digest("hex");
}
