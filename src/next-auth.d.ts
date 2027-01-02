// next-auth.d.ts
import "next-auth";

import { IUser } from "@/types";

declare module "next-auth" {
  interface User {
    id: string;
    _id: string;
    email: string;
    roleCode?: "GERANT" | "SALARIE";
  }

  interface Session {
    user: User;
  }
}
