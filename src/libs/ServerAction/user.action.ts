"use server";
/**
 * Server Actions utilisateur.
 * Lecture de session, lecture par id, mise à jour du profil.
 * Les champs personnels sont chiffrés par le modèle User.
 */

/* Libs */
import * as yup from "yup";
import xss from "xss";

/* Gestion Database */
import { connectDBOnce, User } from "@/libs/database";
/* Types */
import { IUser, ICallbackForUser } from "@/types";
/* Yup */
import { userSchema } from "@/libs/yup";
/* Next Auth */
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/auth";

/**
 * Validate the user
 * @param user - The user to validate
 * @returns The validation result
 */
export const validateUser = async (user: IUser) => {
  return await userSchema.validate(user, {
    abortEarly: false,
  });
};

/**
 * Sanitise les champs texte d'un utilisateur avant écriture.
 * @param user - Utilisateur à nettoyer
 * @returns Utilisateur sanitizé
 */
export const xssUser = async (user: IUser): Promise<IUser | object> => {
  try {
    const xssData: IUser = {
      ...user,
      lastName: user.lastName && xss(user.lastName),
      firstName: user.firstName && xss(user.firstName),
      phone: user.phone && xss(user.phone),
      avatar: user.avatar && xss(user.avatar),
      email: xss(user.email),
      username: xss(user.username),
    };
    return JSON.parse(JSON.stringify(xssData));
  } catch (error) {
    console.error("Erreur lors de la validation du user:", error);
    throw error;
  }
};

/**
 * Met à jour le profil.
 * Le mot de passe, le rôle et les tutos déjà vus ne peuvent pas être écrasés ici.
 */
export const UPDATE_USER = async (
  id: string,
  user: IUser
): Promise<ICallbackForUser> => {
  try {
    /* validation & cleaning */
    const YupValidation = await validateUser(user);
    const cleanUser = await xssUser(YupValidation as IUser);

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return {
        success: false,
        data: null,
        error: "Non autorisé",
        feedback: null,
      };
    }
    if (session.user.id !== id && session.user.roleCode !== "GERANT") {
      return {
        success: false,
        data: null,
        error: "Non autorisé",
        feedback: null,
      };
    }

    const payload = { ...(cleanUser as IUser) };
    delete payload.password;
    delete payload.role;
    delete payload.roleCode;
    // Le tuto se marque uniquement via /api/tutorial, jamais par une édition de profil.
    delete payload.completedTutorials;

    await connectDBOnce();
    const updatedUser: IUser | null = await User.findByIdAndUpdate(
      id,
      payload,
      {
        returnDocument: "after",
      }
    );

    if (updatedUser) {
      const { password, ...userWithoutPassword } = (
        updatedUser as any
      ).toObject();

      return {
        success: true,
        data: JSON.parse(JSON.stringify(userWithoutPassword)),
        error: null,
        feedback: ["Votre profil a été modifié avec succès"],
      };
    } else {
      return {
        success: false,
        data: null,
        error: "Utilisateur non trouvé",
        feedback: null,
      };
    }
  } catch (error) {
    console.error("Erreur lors de la mise à jour du user:", error);
    if (error instanceof yup.ValidationError) {
      return {
        success: false,
        data: null,
        error: null,
        feedback: error.errors,
      };
    } else {
      const message = (error as Error).message;
      return {
        success: false,
        data: null,
        error: message,
        feedback: null,
      };
    }
  }
};

/**
 * Lit un utilisateur par identifiant.
 * @param id - Identifiant Mongo
 */
export async function GET_USER_BY_ID(id: string): Promise<ICallbackForUser> {
  try {
    await connectDBOnce();
    const user = await User.findById(id);
    return {
      success: true,
      data: JSON.parse(JSON.stringify(user)),
      error: null,
      feedback: null,
    };
  } catch (error) {
    const message = (error as Error).message;
    console.error("Erreur lors de la récupération du user:", error);
    return {
      success: false,
      data: null,
      error: message,
      feedback: null,
    };
  }
}

/**
 * Lit l'utilisateur de la session NextAuth courante, sans le mot de passe.
 */
export async function GET_USER_SESSION(): Promise<ICallbackForUser> {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      throw new Error("Session non trouvée");
    }
    const response = await GET_USER_BY_ID(session?.user.id as string);
    const { password, ...userWithoutPassword } = response.data as IUser;

    return {
      success: true,
      data: JSON.parse(JSON.stringify(userWithoutPassword)),
      error: null,
      feedback: null,
    };
  } catch (error) {
    const message = (error as Error).message;
    console.error("Erreur lors de la récupération du user:", error);
    return {
      success: false,
      data: null,
      error: message,
      feedback: null,
    };
  }
}
