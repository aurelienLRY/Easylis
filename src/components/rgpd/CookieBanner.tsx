"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const STORAGE_KEY = "easylis_cookie_notice";

/**
 * Bandeau d'information sur les cookies strictement nécessaires.
 */
export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(localStorage.getItem(STORAGE_KEY) !== "accepted");
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-slate-950/95 text-white p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
      <p className="text-sm">
        Ce site utilise uniquement des cookies nécessaires à la connexion.{" "}
        <Link href="/cookies" className="underline">
          En savoir plus
        </Link>
      </p>
      <button
        type="button"
        className="bg-orange-500 hover:bg-orange-600 rounded-md px-4 py-2 text-sm"
        onClick={() => {
          localStorage.setItem(STORAGE_KEY, "accepted");
          setVisible(false);
        }}
      >
        J&apos;ai compris
      </button>
    </div>
  );
}
