"use client";

/* Components */
import { HeaderBtn } from "@/components";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { setEmailBranding } from "@/libs/settings/emailBranding";
import { BRANDING_UPDATED_EVENT } from "@/libs/settings/brandingEvents";

/** Nom du logiciel, distinct du nom de société affiché en grand. */
const SOFTWARE_NAME = "Easylis";
const SOFTWARE_TAGLINE = `${SOFTWARE_NAME}, logiciel d'aide à la planification`;

/**
 * En-tête : logo et nom de la société, puis la mention du logiciel en plus petit.
 */
export const Header = () => {
  const { status } = useSession();
  const homeHref = status === "authenticated" ? "/dashboard" : "/";
  const [companyName, setCompanyName] = useState("Easylis");
  const [logoUrl, setLogoUrl] = useState("/img/Easylis.png");

  useEffect(() => {
    const loadBranding = () => {
      fetch("/api/public/branding")
        .then((response) => response.json())
        .then((payload) => {
          if (!payload?.success) return;
          setCompanyName(payload.data.companyName || "Easylis");
          setLogoUrl(payload.data.logoUrl || "/img/Easylis.png");
          setEmailBranding({
            companyName: payload.data.companyName,
            contactEmail: payload.data.email,
            phone: payload.data.phone,
          });
        })
        .catch(() => undefined);
    };

    loadBranding();
    window.addEventListener(BRANDING_UPDATED_EVENT, loadBranding);
    return () => {
      window.removeEventListener(BRANDING_UPDATED_EVENT, loadBranding);
    };
  }, []);

  return (
    <header className="flex justify-between items-center p-3  lg:px-10 md:fixed top-0 w-full z-40 bg-slate-900 dark:bg-sky-950 text-white bg-opacity-60 backdrop-blur-md mb-96">
      <Link
        href={homeHref}
        className="flex flex-col gap-0.5 hover:opacity-90 transition-opacity min-w-0"
        aria-label={status === "authenticated" ? "Retour au dashboard" : "Accueil"}
      >
        <span className="flex items-center gap-2 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoUrl}
            alt=""
            width={100}
            height={100}
            className="w-10 h-10 object-contain shrink-0"
            onError={() => setLogoUrl("/img/Easylis.png")}
          />
          <h1 className="text-4xl truncate">{companyName}</h1>
        </span>
        <span className="text-xs italic text-slate-100 pl-12 leading-tight">
          {SOFTWARE_TAGLINE}
        </span>
      </Link>
      <div className="flex items-center gap-2">
        {status === "authenticated" && <HeaderBtn />}
      </div>
    </header>
  );
};
