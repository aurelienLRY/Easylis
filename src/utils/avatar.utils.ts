"use server";

import { ICallback } from "@/types";
import sharp from "sharp";
import * as yup from "yup";
import {
  deleteStorageFile,
  writeStorageFile,
} from "@/libs/storage/media";
import { toMediaUrl } from "@/libs/storage/paths";

const imageSchema = yup.object({
  avatar: yup
    .mixed<File>()
    .required("Veuillez fournir une image.")
    .test(
      "type",
      "Format de fichier invalide. Formats acceptés : jpeg, jpg, png, gif.",
      (value: File | undefined) => {
        return (
          value && ["image/jpeg", "image/png", "image/gif"].includes(value.type)
        );
      }
    ),
});

/**
 * Valide, redimensionne et enregistre l'avatar hors du dossier public.
 */
export async function uploadAvatarAction(
  formData: FormData,
  userId: string,
  previousAvatar?: string | null
): Promise<ICallback & { data: { avatar: string } | null }> {
  const formDataObject = Object.fromEntries(formData);
  try {
    await imageSchema.validate(formDataObject, { abortEarly: false });
    const avatarFile = formData.get("avatar") as File;
    const avatarName = `avatar-${userId}-${Date.now()}.webp`;
    const relativePath = `avatars/${avatarName}`;

    const buffer = Buffer.from(await avatarFile.arrayBuffer());
    const webp = await sharp(buffer)
      .resize({ width: 100, height: 100 })
      .webp({ quality: 80 })
      .toBuffer();

    await writeStorageFile(relativePath, webp);

    if (previousAvatar) {
      const previousRelative = previousAvatar
        .replace(/^\/api\/media\//, "")
        .replace(/^\//, "");
      if (previousRelative.startsWith("avatars/")) {
        await deleteStorageFile(previousRelative);
      }
    }

    return {
      success: true,
      data: { avatar: toMediaUrl(relativePath) },
      feedback: null,
      error: null,
    };
  } catch (err: unknown) {
    console.log("err", err);
    return {
      success: false,
      data: null,
      feedback: null,
      error: err instanceof Error ? err.message : "Upload impossible",
    };
  }
}

/**
 * Vérifie qu'une URL d'avatar répond une image, sinon retourne l'avatar par défaut.
 */
export async function checkAvatarExists(avatarUrl: string) {
  try {
    const response = await fetch(avatarUrl);
    if (
      response.ok &&
      response.headers.get("content-type")?.includes("image")
    ) {
      return avatarUrl;
    }
    return "/img/default-avatar.webp";
  } catch {
    return "/img/default-avatar.webp";
  }
}
