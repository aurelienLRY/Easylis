import { NextResponse } from "next/server";
import sharp from "sharp";
import { getManagerUser } from "@/libs/rgpd/auth";
import { saveAppSettings } from "@/libs/settings/appSettings";
import { writeStorageFile } from "@/libs/storage/media";
import { toMediaUrl } from "@/libs/storage/paths";

/**
 * Enregistre le logo hors du dossier public.
 */
export async function POST(req: Request) {
  const manager = await getManagerUser();
  if (!manager) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("logo") as File | null;
  if (!file) {
    return NextResponse.json({ success: false, error: "Logo manquant" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const webp = await sharp(buffer)
    .resize({ width: 256, height: 256, fit: "inside" })
    .webp({ quality: 85 })
    .toBuffer();

  const relativePath = `branding/logo-${Date.now()}.webp`;
  await writeStorageFile(relativePath, webp);
  const settings = await saveAppSettings({ logoPath: relativePath });

  return NextResponse.json({
    success: true,
    data: { ...settings, logoUrl: toMediaUrl(relativePath) },
  });
}
