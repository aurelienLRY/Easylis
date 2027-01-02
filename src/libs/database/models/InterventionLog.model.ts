import mongoose, { Schema } from "mongoose";
import type {
  HandledBySource,
  InterventionAction,
  InterventionTargetType,
} from "@/types/handler.type";

export interface IInterventionLog {
  _id?: string;
  targetType: InterventionTargetType;
  targetId: string;
  sessionId: string;
  action: InterventionAction;
  actorType: HandledBySource;
  actorUserId: string | null;
  createdAt?: Date;
}

const InterventionLogSchema = new Schema<IInterventionLog>(
  {
    targetType: {
      type: String,
      required: true,
      enum: ["session", "booking"],
      index: true,
    },
    targetId: { type: String, required: true, index: true },
    sessionId: { type: String, required: true, index: true },
    action: {
      type: String,
      required: true,
      enum: ["created", "updated", "validated", "canceled", "archived", "deleted"],
    },
    actorType: {
      type: String,
      required: true,
      enum: ["user", "website"],
    },
    actorUserId: { type: String, default: null, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

/**
 * Journal des interventions sur une session ou une réservation.
 * N'empêche pas un autre compte d'intervenir ensuite.
 */
export const InterventionLog =
  mongoose.models.InterventionLog ||
  mongoose.model<IInterventionLog>("InterventionLog", InterventionLogSchema);
