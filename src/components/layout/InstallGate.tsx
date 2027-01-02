"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Redirige vers la première installation tant que les paramètres n'ont pas été saisis.
 */
export function InstallGate() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      try {
        const response = await fetch("/api/public/install-status");
        const payload = await response.json();
        if (cancelled || !payload?.success) {
          return;
        }

        const installed = Boolean(payload.data?.installed);
        if (!installed && pathname !== "/install") {
          router.replace("/install");
          return;
        }
        if (installed && pathname === "/install") {
          router.replace("/");
        }
      } catch {
        /* la page reste utilisable si le statut n'est pas lisible */
      }
    };

    check();
    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  return null;
}
