import { NextResponse } from "next/server";
import { connectDBOnce, CustomerSession, GdprRequest } from "@/libs/database";
import { getStaffSession } from "@/libs/rgpd/auth";
import type { ICustomerSession } from "@/types";

/**
 * Indicateurs de suivi RGPD pour le tableau de bord.
 */
export async function GET() {
  const session = await getStaffSession();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  await connectDBOnce();
  const requests = await GdprRequest.find();
  const now = new Date();
  const pending = requests.filter((item) => item.status === "pending" || item.status === "in_progress");
  const overdue = pending.filter((item) => new Date(item.dueAt) < now);

  const bookings = (await CustomerSession.find({
    anonymizedAt: null,
  })) as ICustomerSession[];
  const missingConsent = bookings.filter((booking) => !booking.privacyAcceptedAt).length;

  return NextResponse.json({
    success: true,
    data: {
      pendingRequests: pending.length,
      overdueRequests: overdue.length,
      missingConsent,
    },
  });
}
