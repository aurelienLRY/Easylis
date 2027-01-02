import mongoose, { Schema } from "mongoose";
import type { IPushSubscription } from "@/types/notification.type";

const PushSubscriptionSchema = new Schema<IPushSubscription>(
  {
    userId: { type: String, required: true, index: true },
    endpoint: { type: String, required: true, unique: true },
    p256dh: { type: String, required: true },
    auth: { type: String, required: true },
    userAgent: { type: String, default: null },
  },
  { timestamps: true }
);

/**
 * Un compte peut avoir plusieurs navigateurs : ordinateur, téléphone, etc.
 * L'endpoint identifie l'appareil ; `userId` dit à qui envoyer.
 */
export const PushSubscription =
  mongoose.models.PushSubscription ||
  mongoose.model<IPushSubscription>("PushSubscription", PushSubscriptionSchema);
