import { connectDBOnce } from "@/libs/database/setting.mongoose";
import { User } from "@/libs/database/models/User.model";
import { ensureUserRoles } from "@/libs/settings/appSettings";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { getAuthSecret } from "@/libs/auth/secret";

/**
 * Configuration NextAuth : connexion email / mot de passe et session JWT.
 */
export const authOptions: NextAuthOptions = {
  debug: true, // Pour activer les logs de debug
  providers: [
    CredentialsProvider({
      name: "Credentials",
      id: "credentials",
      credentials: {
        email: { label: "Email", type: "text", placeholder: "jsmith" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          await connectDBOnce();
          await ensureUserRoles();
          const userFound = await User.findOne({
            email: credentials?.email,
          });
          console.log("userFound", userFound);

          if (!userFound) throw new Error("Email inconnu");

          const passwordMatch = await bcrypt.compare(
            credentials!.password,
            userFound.password
          );

          if (!passwordMatch) throw new Error("Mot de passe incorrect");
          return {
            id: String(userFound._id),
            _id: String(userFound._id),
            email: userFound.email,
            roleCode: userFound.roleCode || "SALARIE",
          };
        } catch (error) {
          console.error("Error authorizing user:", error);
          throw new Error("Erreur lors de l'authentification");
        }
      },
    }),
  ],
  pages: {
    signIn: "/",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // On ajoute les informations de l'utilisateur au token
      if (user) {
        token.id = user._id as string;
        token._id = user.id as string;
        token.email = user.email as string;
        token.roleCode = (user as { roleCode?: string }).roleCode || "SALARIE";
      }

      if (trigger === "update" && session) {
        token.id = session.user.id as string;
        token._id = session.user.id as string;
        token.email = session.user.email as string;
      }

      return token;
    },
    async session({ session, token }) {
      if (token) {
        // On ajoute les informations du token à la session utilisateur
        session.user = {
          id: token.id as string,
          _id: token.id as string,
          email: token.email as string,
          roleCode: (token.roleCode as "GERANT" | "SALARIE") || "SALARIE",
        };
      }
      return session;
    },
  },
  secret: getAuthSecret(),
};
