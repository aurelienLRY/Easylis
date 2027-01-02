import mongoose, { Schema } from "mongoose";

export interface IGdprAuditLog {
  _id?: string;
  action: string;
  actorId?: string | null;
  subjectEmailHash?: string | null;
  details?: string | null;
  createdAt?: Date;
}

const GdprAuditLogSchema = new Schema<IGdprAuditLog>(
  {
    action: { type: String, required: true, index: true },
    actorId: { type: String, default: null },
    subjectEmailHash: { type: String, default: null, index: true },
    details: { type: String, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const GdprAuditLog =
  mongoose.models.GdprAuditLog ||
  mongoose.model<IGdprAuditLog>("GdprAuditLog", GdprAuditLogSchema);
