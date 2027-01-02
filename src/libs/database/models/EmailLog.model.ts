import mongoose, { Schema, Document } from "mongoose";
import { decryptValue, encryptValue, hashEmail } from "@/utils/cryptoSafe";

export interface IEmailLog extends Document {
  recipient: string;
  recipientHash?: string;
  subject: string;
  content: string;
  status: 'sent' | 'failed' | 'pending';
  messageId?: string;
  error?: string;
  sentAt: Date;
  userId: string;
  scenario: string;
  retryCount: number;
  customerId?: string;
  sessionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const EmailLogSchema = new Schema<IEmailLog>(
  {
    recipient: {
      type: String,
      required: true,
      trim: true,
    },
    recipientHash: {
      type: String,
      trim: true,
      index: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['sent', 'failed', 'pending'],
      default: 'pending',
    },
    messageId: {
      type: String,
      trim: true,
    },
    error: {
      type: String,
      trim: true,
    },
    sentAt: {
      type: Date,
      default: Date.now,
    },
    userId: {
      type: String,
      required: true,
    },
    scenario: {
      type: String,
      required: true,
      enum: [
        'BOOKING_REQUEST',
        'ADD_CUSTOMER',
        'UPDATE_CUSTOMER',
        'CANCEL_CUSTOMER',
        'UPDATE_SESSION',
        'SESSION_PHOTOS_SHARE',
        'CUSTOM',
      ],
    },
    retryCount: {
      type: Number,
      default: 0,
    },
    customerId: {
      type: String,
      trim: true,
    },
    sessionId: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index pour améliorer les performances des requêtes
EmailLogSchema.index({ userId: 1, sentAt: -1 });
EmailLogSchema.index({ status: 1 });
EmailLogSchema.index({ scenario: 1 });
EmailLogSchema.index({ recipient: 1 });

/**
 * Chiffre le destinataire et le contenu avant écriture.
 */
async function encryptEmailLog(doc: IEmailLog) {
  if (doc.recipient) {
    doc.recipientHash = hashEmail(doc.recipient);
    doc.recipient = (await encryptValue(doc.recipient)) as string;
  }
  if (doc.subject) {
    doc.subject = (await encryptValue(doc.subject)) as string;
  }
  if (doc.content) {
    doc.content = (await encryptValue(doc.content)) as string;
  }
}

/**
 * Déchiffre un journal d'email pour l'affichage back-office.
 */
export async function decryptEmailLog(doc: IEmailLog | null) {
  if (!doc) return;
  doc.recipient = (await decryptValue(doc.recipient)) as string;
  doc.subject = (await decryptValue(doc.subject)) as string;
  doc.content = (await decryptValue(doc.content)) as string;
}

EmailLogSchema.pre("save", async function () {
  await encryptEmailLog(this);
});

EmailLogSchema.pre("findOneAndUpdate", async function () {
  const update: Record<string, string> = this.getUpdate() as Record<string, string>;
  if (update.recipient) {
    update.recipientHash = hashEmail(update.recipient);
    update.recipient = (await encryptValue(update.recipient)) as string;
  }
  if (update.subject) {
    update.subject = (await encryptValue(update.subject)) as string;
  }
  if (update.content) {
    update.content = (await encryptValue(update.content)) as string;
  }
});

EmailLogSchema.post("find", async function (docs: IEmailLog[]) {
  await Promise.all(docs.map((doc) => decryptEmailLog(doc)));
});

EmailLogSchema.post("findOne", async function (doc: IEmailLog | null) {
  await decryptEmailLog(doc);
});

export const EmailLog = mongoose.models.EmailLog || mongoose.model<IEmailLog>("EmailLog", EmailLogSchema); 