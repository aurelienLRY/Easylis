import mongoose, { Schema, model } from "mongoose";
import { ROLE_CODES, type RoleCode } from "@/libs/roles/constants";

export interface IRole {
  _id?: string;
  code: RoleCode;
  label: string;
  description: string;
}

const RoleSchema = new Schema<IRole>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      enum: ROLE_CODES,
    },
    label: { type: String, required: true },
    description: { type: String, required: true },
  },
  { timestamps: true }
);

/**
 * Table des rôles back-office (gérant, salarié).
 */
export const Role = mongoose.models?.Role || model<IRole>("Role", RoleSchema);
