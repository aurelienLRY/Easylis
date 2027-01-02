import mongoose, { Schema } from "mongoose";
import {
  GDPR_REQUEST_STATUSES,
  GDPR_REQUEST_TYPES,
  type GdprRequestStatus,
  type GdprRequestType,
} from "@/libs/rgpd/constants";
import { decryptValue, encryptValue, hashEmail } from "@/utils/cryptoSafe";

export interface IGdprRequest {
  _id?: string;
  email: string;
  emailHash: string;
  requestType: GdprRequestType;
  status: GdprRequestStatus;
  message?: string | null;
  dueAt: Date;
  processedAt?: Date | null;
  processedBy?: string | null;
  resolutionNote?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const GdprRequestSchema = new Schema<IGdprRequest>(
  {
    email: { type: String, required: true },
    emailHash: { type: String, required: true, index: true },
    requestType: { type: String, required: true, enum: GDPR_REQUEST_TYPES },
    status: {
      type: String,
      required: true,
      enum: GDPR_REQUEST_STATUSES,
      default: "pending",
    },
    message: { type: String, default: null },
    dueAt: { type: Date, required: true },
    processedAt: { type: Date, default: null },
    processedBy: { type: String, default: null },
    resolutionNote: { type: String, default: null },
  },
  { timestamps: true }
);

GdprRequestSchema.pre("validate", function () {
  if (this.email && !this.emailHash) {
    this.emailHash = hashEmail(this.email);
  }
});

GdprRequestSchema.pre("save", async function () {
  if (this.email?.includes("@")) {
    this.emailHash = hashEmail(this.email);
    this.email = (await encryptValue(this.email.toLowerCase())) as string;
  }
  if (this.message) {
    this.message = (await encryptValue(this.message)) as string;
  }
});

async function decryptRequest(doc: IGdprRequest | null) {
  if (!doc) return;
  doc.email = (await decryptValue(doc.email)) as string;
  if (doc.message) {
    doc.message = (await decryptValue(doc.message)) as string;
  }
}

GdprRequestSchema.post("find", async function (docs: IGdprRequest[]) {
  await Promise.all(docs.map((doc) => decryptRequest(doc)));
});

GdprRequestSchema.post("findOne", async function (doc: IGdprRequest | null) {
  await decryptRequest(doc);
});

export const GdprRequest =
  mongoose.models.GdprRequest ||
  mongoose.model<IGdprRequest>("GdprRequest", GdprRequestSchema);
