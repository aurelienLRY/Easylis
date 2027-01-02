import mongoose, { Schema } from "mongoose";

export interface IMediaFile {
  relativePath: string;
  contentType: string;
  data: Buffer;
}

const MediaFileSchema = new Schema<IMediaFile>(
  {
    relativePath: { type: String, required: true, unique: true },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

/**
 * Copie durable des avatars et du logo.
 * Le disque local peut disparaître au redéploiement ; Mongo conserve le fichier.
 */
export const MediaFile =
  mongoose.models.MediaFile ||
  mongoose.model<IMediaFile>("MediaFile", MediaFileSchema);
