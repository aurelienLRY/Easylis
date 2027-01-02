import { NextRequest, NextResponse } from "next/server";
import { getStaffUser } from "@/libs/rgpd/auth";
import {
  countUserPushSubscriptions,
  deletePushSubscription,
  resolveVapidConfig,
  savePushSubscription,
} from "@/libs/notifications/push";
import {
  canReceiveStaffNotifications,
  isValidPushSubscription,
} from "@/utils/notification.utils";

/**
 * État des notifications pour le compte connecté, et clé publique VAPID.
 */
export async function GET() {
  const staff = await getStaffUser();
  if (!staff?._id) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  const eligible = canReceiveStaffNotifications(staff.roleCode);
  const vapid = eligible ? await resolveVapidConfig() : null;
  const deviceCount = eligible
    ? await countUserPushSubscriptions(String(staff._id))
    : 0;

  return NextResponse.json({
    success: true,
    data: {
      eligible,
      configured: Boolean(vapid?.publicKey),
      publicKey: vapid?.publicKey || null,
      deviceCount,
    },
  });
}

/**
 * Enregistre le navigateur courant pour le compte connecté.
 */
export async function POST(req: NextRequest) {
  const staff = await getStaffUser();
  if (!staff?._id) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  if (!canReceiveStaffNotifications(staff.roleCode)) {
    return NextResponse.json(
      { success: false, error: "Ce compte ne reçoit pas les notifications métier" },
      { status: 403 }
    );
  }

  const body = await req.json();
  if (!isValidPushSubscription(body?.subscription)) {
    return NextResponse.json(
      { success: false, error: "Abonnement navigateur invalide" },
      { status: 400 }
    );
  }

  await savePushSubscription({
    userId: String(staff._id),
    subscription: body.subscription,
    userAgent: req.headers.get("user-agent"),
  });

  return NextResponse.json({
    success: true,
    data: {
      deviceCount: await countUserPushSubscriptions(String(staff._id)),
    },
  });
}

/**
 * Retire le navigateur courant du compte connecté.
 */
export async function DELETE(req: NextRequest) {
  const staff = await getStaffUser();
  if (!staff?._id) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const endpoint = typeof body?.endpoint === "string" ? body.endpoint : "";
  if (!endpoint) {
    return NextResponse.json(
      { success: false, error: "Navigateur introuvable" },
      { status: 400 }
    );
  }

  await deletePushSubscription({
    userId: String(staff._id),
    endpoint,
  });

  return NextResponse.json({
    success: true,
    data: {
      deviceCount: await countUserPushSubscriptions(String(staff._id)),
    },
  });
}
