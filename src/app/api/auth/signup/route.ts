import { connectDBOnce } from "@/libs/database/setting.mongoose";
import { User } from "@/libs/database/models/User.model";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

/**
 * Crée un compte utilisateur. Route historique protégée par `NEXT_API_TOKEN`.
 * La création nominale passe par `/api/user`.
 */
export async function POST(req: Request) {
  if (!process.env.NEXT_API_TOKEN) {
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }

  const token = req.headers.get("Authorization")?.replace("Bearer ", "");
  if (!token || token !== process.env.NEXT_API_TOKEN) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const { email, password, username } = await req.json();
  await connectDBOnce();
  const hashedPassword = await bcrypt.hash(password, 10);
  const userCount = await User.countDocuments();
  const user = new User({
    email,
    password: hashedPassword,
    username,
    roleCode: userCount === 0 ? "GERANT" : "SALARIE",
  });
  await user.save();
  return NextResponse.json({ message: "User created" }, { status: 201 });
}
