import { generateVAPIDKeys, sendNotification, setVapidDetails } from "web-push";
import { connectDBOnce } from "@/libs/database/setting.mongoose";
import { User } from "@/libs/database/models/User.model";
import { PushSubscription } from "@/libs/database/models/PushSubscription.model";
import { PushConfig } from "@/libs/database/models/PushConfig.model";
import {
  buildPendingBookingNotification,
  canReceiveStaffNotifications,
} from "@/utils/notification.utils";
import { decryptValue, encryptValue } from "@/utils/cryptoSafe";
import type { StaffPushPayload } from "@/types/notification.type";

type BrowserSubscription = {
  endpoint: string;
  keys: { p256dh: string; auth: string };
};

type VapidConfig = {
  publicKey: string;
  privateKey: string;
  subject: string;
};

const DEFAULT_VAPID_SUBJECT = "mailto:notifications@easylis.local";

/**
 * Indique si les clés VAPID sont déjà présentes dans l'environnement.
 */
export function isPushConfigured(): boolean {
  return Boolean(
    process.env.VAPID_PUBLIC_KEY &&
      process.env.VAPID_PRIVATE_KEY &&
      process.env.VAPID_SUBJECT
  );
}

/**
 * Retourne la clé publique VAPID de l'environnement, ou null.
 */
export function getVapidPublicKey(): string | null {
  return process.env.VAPID_PUBLIC_KEY || process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || null;
}

function envVapidConfig(): VapidConfig | null {
  if (!isPushConfigured()) {
    return null;
  }
  return {
    publicKey: process.env.VAPID_PUBLIC_KEY as string,
    privateKey: process.env.VAPID_PRIVATE_KEY as string,
    subject: process.env.VAPID_SUBJECT as string,
  };
}

/**
 * Lit ou crée les clés VAPID.
 * L'environnement reste prioritaire. Sinon les clés sont conservées en base,
 * pour qu'un hébergement sans ces variables affiche quand même la cloche.
 */
export async function resolveVapidConfig(): Promise<VapidConfig | null> {
  const fromEnv = envVapidConfig();
  if (fromEnv) {
    return fromEnv;
  }

  try {
    await connectDBOnce();
    const existing = await PushConfig.findOne({ key: "vapid" });
    if (existing?.publicKey && existing.privateKey) {
      const privateKey = await decryptValue(existing.privateKey);
      if (!privateKey) {
        return null;
      }
      return {
        publicKey: existing.publicKey,
        privateKey,
        subject: existing.subject || DEFAULT_VAPID_SUBJECT,
      };
    }

    const generated = generateVAPIDKeys();
    const encryptedPrivate = await encryptValue(generated.privateKey);
    if (!encryptedPrivate) {
      return null;
    }

    await PushConfig.updateOne(
      { key: "vapid" },
      {
        $setOnInsert: {
          key: "vapid",
          publicKey: generated.publicKey,
          privateKey: encryptedPrivate,
          subject: process.env.VAPID_SUBJECT || DEFAULT_VAPID_SUBJECT,
        },
      },
      { upsert: true }
    );

    const stored = await PushConfig.findOne({ key: "vapid" });
    if (!stored?.publicKey || !stored.privateKey) {
      return null;
    }
    const privateKey = await decryptValue(stored.privateKey);
    if (!privateKey) {
      return null;
    }
    return {
      publicKey: stored.publicKey,
      privateKey,
      subject: stored.subject || DEFAULT_VAPID_SUBJECT,
    };
  } catch (error) {
    console.error("Clés VAPID indisponibles:", error);
    return null;
  }
}

async function configureWebPush(): Promise<boolean> {
  const vapid = await resolveVapidConfig();
  if (!vapid) return false;
  setVapidDetails(vapid.subject, vapid.publicKey, vapid.privateKey);
  return true;
}

/**
 * Enregistre ou met à jour le navigateur d'un compte.
 */
export async function savePushSubscription(params: {
  userId: string;
  subscription: BrowserSubscription;
  userAgent?: string | null;
}) {
  await connectDBOnce();
  return PushSubscription.findOneAndUpdate(
    { endpoint: params.subscription.endpoint },
    {
      userId: params.userId,
      endpoint: params.subscription.endpoint,
      p256dh: params.subscription.keys.p256dh,
      auth: params.subscription.keys.auth,
      userAgent: params.userAgent || null,
    },
    { upsert: true, returnDocument: "after" }
  );
}

/**
 * Retire un navigateur, éventuellement limité au compte connecté.
 */
export async function deletePushSubscription(params: {
  userId: string;
  endpoint: string;
}) {
  await connectDBOnce();
  await PushSubscription.deleteOne({
    userId: params.userId,
    endpoint: params.endpoint,
  });
}

/**
 * Compte les navigateurs enregistrés pour un compte.
 */
export async function countUserPushSubscriptions(userId: string): Promise<number> {
  await connectDBOnce();
  return PushSubscription.countDocuments({ userId });
}

async function sendToSubscription(
  subscription: {
    _id: unknown;
    endpoint: string;
    p256dh: string;
    auth: string;
  },
  payload: StaffPushPayload
) {
  try {
    await sendNotification(
      {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.p256dh,
          auth: subscription.auth,
        },
      },
      JSON.stringify(payload)
    );
    return true;
  } catch (error) {
    const statusCode =
      error && typeof error === "object" && "statusCode" in error
        ? Number((error as { statusCode?: number }).statusCode)
        : 0;
    if (statusCode === 404 || statusCode === 410) {
      await PushSubscription.deleteOne({ _id: subscription._id });
    } else {
      console.error("Notification push impossible:", error);
    }
    return false;
  }
}

/**
 * Envoie une notification à tous les navigateurs des comptes d'exploitation.
 */
export async function sendStaffPush(payload: StaffPushPayload): Promise<number> {
  if (!(await configureWebPush())) {
    return 0;
  }

  await connectDBOnce();
  // Lecture native : `User.find()` déchiffre le profil, inutile ici et fragile avec `select`.
  const users = await User.collection
    .find({}, { projection: { roleCode: 1 } })
    .toArray();
  const recipientIds = users
    .filter((user) => canReceiveStaffNotifications(user.roleCode as string | undefined))
    .map((user) => String(user._id));

  if (recipientIds.length === 0) return 0;

  const subscriptions = await PushSubscription.find({
    userId: { $in: recipientIds },
  });

  const results = await Promise.all(
    subscriptions.map((subscription) => sendToSubscription(subscription, payload))
  );
  return results.filter(Boolean).length;
}

/**
 * Prévient l'équipe qu'une réservation du site web est en attente.
 * L'échec du push ne doit pas faire échouer la réservation.
 */
export async function notifyPendingWebsiteBooking(): Promise<void> {
  try {
    await sendStaffPush(buildPendingBookingNotification());
  } catch (error) {
    console.error("Notification de réservation en attente impossible:", error);
  }
}
