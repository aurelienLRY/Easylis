import { NextRequest, NextResponse } from "next/server";
import { getStaffSession } from "@/libs/rgpd/auth";
import { readMediaFile } from "@/libs/storage/media";
import { normalizeMediaRelativePath } from "@/libs/storage/paths";

/**
 * Restitue une image stockée hors de `public`.
 * Les logos sont publics ; les avatars exigent une session.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const params = await context.params;
  const relativePath = normalizeMediaRelativePath((params.path || []).join("/"));
  if (!relativePath) {
    return NextResponse.json({ error: "Fichier introuvable" }, { status: 404 });
  }

  if (relativePath.startsWith("avatars/")) {
    const session = await getStaffSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
  }

  const file = await readMediaFile(relativePath);
  if (!file) {
    return NextResponse.json({ error: "Fichier introuvable" }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": file.contentType,
      "Cache-Control": relativePath.startsWith("branding/")
        ? "public, max-age=3600"
        : "private, max-age=300",
    },
  });
}
