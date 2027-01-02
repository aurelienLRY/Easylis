import { NextResponse } from "next/server";
import { getManagerUser } from "@/libs/rgpd/auth";
import { writeGdprAudit } from "@/libs/rgpd/audit";
import { buildBackupArchive } from "@/libs/backup/buildBackup";

/**
 * Télécharge la sauvegarde complète : base + fichiers. Réservé au gérant.
 */
export async function GET() {
  const manager = await getManagerUser();
  if (!manager) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  const archive = await buildBackupArchive();
  await writeGdprAudit({
    action: "backup.download",
    actorId: String(manager._id),
    details: archive.filename,
  });

  return new NextResponse(new Uint8Array(archive.buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${archive.filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
