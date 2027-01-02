import { NextResponse } from "next/server";
import { getStaffUser } from "@/libs/rgpd/auth";
import { User } from "@/libs/database/models/User.model";
import {
  CURRENT_TUTORIAL_ID,
  hasCompletedTutorial,
} from "@/utils/tutorial.utils";

/**
 * Indique si le compte connecté a déjà vu le tuto des nouveautés.
 */
export async function GET() {
  const staff = await getStaffUser();
  if (!staff) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  return NextResponse.json({
    success: true,
    data: {
      tutorialId: CURRENT_TUTORIAL_ID,
      completed: hasCompletedTutorial(staff.completedTutorials),
    },
  });
}

/**
 * Enregistre que le compte a vu, ou passé, le tuto des nouveautés.
 */
export async function POST() {
  const staff = await getStaffUser();
  if (!staff?._id) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  await User.updateOne(
    { _id: staff._id },
    { $addToSet: { completedTutorials: CURRENT_TUTORIAL_ID } }
  );

  const stored = await User.findById(staff._id);
  if (!hasCompletedTutorial(stored?.completedTutorials)) {
    return NextResponse.json(
      { success: false, error: "Impossible d'enregistrer le tuto" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    data: {
      tutorialId: CURRENT_TUTORIAL_ID,
      completed: true,
    },
  });
}
