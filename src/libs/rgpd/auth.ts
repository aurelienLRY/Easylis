import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/auth";

/**
 * Retourne la session back-office, ou null si l'utilisateur n'est pas connecté.
 */
export async function getStaffSession() {
  return getServerSession(authOptions);
}
