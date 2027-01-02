"use client";

import { useState, type ReactNode } from "react";

/**
 * Encart d'introduction : à quoi sert l'écran, et ce qu'on peut y faire.
 */
export function PageIntro({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-md border border-sky-300 bg-sky-50 p-4 text-sm leading-6 text-slate-800 dark:border-sky-700/60 dark:bg-sky-950/50 dark:text-white">
      <p className="font-semibold mb-1">{title}</p>
      <div className="opacity-90 flex flex-col gap-2">{children}</div>
    </div>
  );
}

/**
 * Aide courte sous un titre, avec un détail dépliable.
 */
export function SectionHelp({
  summary,
  details,
}: {
  summary: string;
  details?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="text-sm leading-6">
      <p className="opacity-80">{summary}</p>
      {details && (
        <>
          <button
            type="button"
            className="underline text-xs mt-1 opacity-90"
            onClick={() => setOpen((current) => !current)}
          >
            {open ? "Masquer l'explication" : "À quoi ça sert ?"}
          </button>
          {open && <p className="mt-2 opacity-80">{details}</p>}
        </>
      )}
    </div>
  );
}
