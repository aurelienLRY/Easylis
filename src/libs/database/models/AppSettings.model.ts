import mongoose, { Schema, model } from "mongoose";

export interface IAppSettings {
  _id?: string;
  key: string;
  installed: boolean;
  brandName: string;
  companyName: string;
  email: string;
  phone: string;
  address: string;
  siret: string;
  dpoEmail: string;
  logoPath: string | null;
}

const AppSettingsSchema = new Schema<IAppSettings>(
  {
    key: { type: String, required: true, unique: true, default: "app" },
    installed: { type: Boolean, default: false },
    brandName: { type: String, default: "Easylis" },
    companyName: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    siret: { type: String, default: "" },
    dpoEmail: { type: String, default: "" },
    logoPath: { type: String, default: null },
  },
  { timestamps: true }
);

/**
 * Paramètres d'installation : identité de l'exploitant et marque affichée.
 */
export const AppSettings =
  mongoose.models?.AppSettings ||
  model<IAppSettings>("AppSettings", AppSettingsSchema);
