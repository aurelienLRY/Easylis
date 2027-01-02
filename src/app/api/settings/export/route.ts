import { NextResponse } from "next/server";
import { getManagerUser } from "@/libs/rgpd/auth";
import { writeGdprAudit } from "@/libs/rgpd/audit";
import { buildReadableExport } from "@/libs/backup/readableExport";
import { toJsonBuffer } from "@/libs/backup/serialize";

/**
 * Télécharge l'export lisible des données. Réservé au gérant.
 */
export async function GET() {
  const manager = await getManagerUser();
  if (!manager) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }

  const payload = await buildReadableExport();
  const stamp = new Date().toISOString().slice(0, 10);
  const filename = `easylis-export-${stamp}.json`;

  await writeGdprAudit({
    action: "data.export",
    actorId: String(manager._id),
    details: filename,
  });

  return new NextResponse(new Uint8Array(toJsonBuffer(payload)), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
