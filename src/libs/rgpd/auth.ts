import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/auth";
import { connectDBOnce } from "@/libs/database/setting.mongoose";
import { User } from "@/libs/database/models/User.model";
import { isManagerRole } from "@/libs/roles/constants";

/**
 * Retourne la session back-office, ou null si l'utilisateur n'est pas connecté.
 */
export async function getStaffSession() {
  return getServerSession(authOptions);
}

/**
 * Charge le compte connecté, avec son rôle à jour.
 */
export async function getStaffUser() {
  const session = await getStaffSession();
  if (!session?.user?.id) {
    return null;
  }

  await connectDBOnce();
  return User.findById(session.user.id);
}

/**
 * Retourne le compte gérant connecté, sinon null.
 */
export async function getManagerUser() {
  const user = await getStaffUser();
  if (!user || !isManagerRole(user.roleCode)) {
    return null;
  }
  return user;
}
