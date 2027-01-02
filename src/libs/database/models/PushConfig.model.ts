import mongoose, { Schema } from "mongoose";

export interface IPushConfig {
  key: string;
  publicKey: string;
  privateKey: string;
  subject: string;
}

const PushConfigSchema = new Schema<IPushConfig>(
  {
    key: { type: String, required: true, unique: true, default: "vapid" },
    publicKey: { type: String, required: true },
    privateKey: { type: String, required: true },
    subject: { type: String, required: true },
  },
  { timestamps: true }
);

/**
 * Clés VAPID conservées en base quand l'hébergeur ne les a pas encore fournies.
 * La clé privée est chiffrée avant écriture.
 */
export const PushConfig =
  mongoose.models.PushConfig ||
  mongoose.model<IPushConfig>("PushConfig", PushConfigSchema);
