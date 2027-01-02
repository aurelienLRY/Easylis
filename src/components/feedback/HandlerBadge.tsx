"use client";

import { Tooltip } from "antd";
import type { IHandlerBadge } from "@/types/handler.type";

/**
 * Pastille du responsable d'une session ou d'une réservation.
 * Photo si elle existe, sinon initiales. Le site web affiche le logo.
 * Le survol indique qui s'en est occupé, sans bloquer les autres interventions.
 */
export function HandlerBadge({
  handler,
  className = "",
  tourId,
}: {
  handler?: IHandlerBadge | null;
  className?: string;
  tourId?: string;
}) {
  if (!handler) {
    return null;
  }

  const title =
    handler.source === "website"
      ? "Demande reçue par le site web"
      : `${handler.displayName} s'en occupe`;

  return (
    <Tooltip title={title}>
      <span
        className={`inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-slate-900 text-sm font-bold text-white shadow ${className}`}
        aria-label={title}
        data-tour={tourId}
      >
        {handler.source === "website" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={handler.logoUrl || "/img/Easylis.png"}
            alt="Site web"
            className="h-full w-full object-contain bg-white p-1"
          />
        ) : handler.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={handler.avatarUrl}
            alt={handler.displayName}
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{handler.initials}</span>
        )}
      </span>
    </Tooltip>
  );
}
