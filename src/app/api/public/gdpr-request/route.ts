import { NextRequest, NextResponse } from "next/server";
import { connectDBOnce, GdprRequest } from "@/libs/database";
import {
  GDPR_REQUEST_TYPES,
  GDPR_RESPONSE_DAYS,
  type GdprRequestType,
} from "@/libs/rgpd/constants";
import { writeGdprAudit } from "@/libs/rgpd/audit";

const recentRequests = new Map<string, number>();

/**
 * Enregistre une demande publique d'exercice de droits RGPD.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email || "")
      .trim()
      .toLowerCase();
    const requestType = String(body.requestType || "") as GdprRequestType;
    const message = body.message ? String(body.message).slice(0, 2000) : null;
    const honeypot = String(body.website || "");

    if (honeypot) {
      return NextResponse.json({ success: true });
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: "Email invalide" },
        { status: 400 }
      );
    }

    if (!GDPR_REQUEST_TYPES.includes(requestType)) {
      return NextResponse.json(
        { success: false, error: "Type de demande invalide" },
        { status: 400 }
      );
    }

    const ip = request.headers.get("x-forwarded-for") || "unknown";
    const last = recentRequests.get(ip) || 0;
    if (Date.now() - last < 60_000) {
      return NextResponse.json(
        { success: false, error: "Veuillez patienter avant une nouvelle demande" },
        { status: 429 }
      );
    }
    recentRequests.set(ip, Date.now());

    await connectDBOnce();
    const dueAt = new Date();
    dueAt.setDate(dueAt.getDate() + GDPR_RESPONSE_DAYS);

    const created = await GdprRequest.create({
      email,
      requestType,
      message,
      status: "pending",
      dueAt,
    });

    await writeGdprAudit({
      action: "request.created",
      subjectEmail: email,
      details: requestType,
    });

    return NextResponse.json({
      success: true,
      data: { id: created._id, dueAt },
    });
  } catch (error) {
    console.error("Erreur demande RGPD:", error);
    return NextResponse.json(
      { success: false, error: "Impossible d'enregistrer la demande" },
      { status: 500 }
    );
  }
}
