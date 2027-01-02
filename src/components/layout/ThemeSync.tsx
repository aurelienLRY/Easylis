"use client";

import { useEffect } from "react";

/**
 * Applique le thème mémorisé dès le chargement, même si le menu avatar n'est pas ouvert.
 */
export function ThemeSync() {
  useEffect(() => {
    const theme = localStorage.getItem("theme");
    if (theme === "light") {
      document.documentElement.classList.remove("dark");
      return;
    }
    document.documentElement.classList.add("dark");
  }, []);

  return null;
}
