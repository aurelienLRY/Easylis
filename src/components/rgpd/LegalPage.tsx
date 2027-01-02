import { getDataController } from "@/libs/rgpd/controller";
import type { ReactNode } from "react";

/**
 * Gabarit commun des pages légales publiques.
 */
export async function LegalPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const controller = await getDataController();
  return (
    <article className="w-full max-w-3xl mx-auto px-4 py-8 text-left text-gray-900 dark:text-white">
      <h1 className="text-3xl font-semibold mb-4">{title}</h1>
      <p className="text-sm opacity-70 mb-6">
        {controller.brand} — {controller.name}
      </p>
      <div className="flex flex-col gap-4 text-sm leading-6">{children}</div>
    </article>
  );
}
