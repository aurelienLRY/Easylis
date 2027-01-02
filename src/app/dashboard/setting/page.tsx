"use client";

import { FormEvent, useEffect, useState } from "react";
import { CompanyFields, type CompanyValues } from "@/components/settings/CompanyFields";
import { PageIntro, SectionHelp } from "@/components/feedback/HelpNotice";
import { notifyBrandingUpdated } from "@/libs/settings/brandingEvents";

/**
 * Paramètres d'exploitation : identité, marque et logo.
 */
export default function SettingPage() {
  const [company, setCompany] = useState<CompanyValues>({
    brandName: "Easylis",
    companyName: "",
    email: "",
    phone: "",
    address: "",
    siret: "",
    dpoEmail: "",
  });
  const [logoUrl, setLogoUrl] = useState("/img/Easylis.png");
  const [message, setMessage] = useState<string | null>(null);
  const [backupBusy, setBackupBusy] = useState<"backup" | "export" | null>(null);

  const load = async () => {
    const response = await fetch("/api/settings");
    const payload = await response.json();
    if (!payload.success) {
      setMessage(payload.error || "Impossible de lire les paramètres");
      return;
    }
    setCompany({
      brandName: payload.data.brandName || "Easylis",
      companyName: payload.data.companyName || "",
      email: payload.data.email || "",
      phone: payload.data.phone || "",
      address: payload.data.address || "",
      siret: payload.data.siret || "",
      dpoEmail: payload.data.dpoEmail || "",
    });
    if (payload.data.logoPath) {
      setLogoUrl(`/api/media/${payload.data.logoPath}`);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onChange = (field: keyof CompanyValues, value: string) => {
    setCompany((current) => ({ ...current, [field]: value }));
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const response = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(company),
    });
    const payload = await response.json();
    if (payload.success) {
      notifyBrandingUpdated();
      setMessage("Paramètres enregistrés");
    } else {
      setMessage(payload.error);
    }
  };

  const onLogo = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const response = await fetch("/api/settings/logo", {
      method: "POST",
      body: form,
    });
    const payload = await response.json();
    if (payload.success) {
      setLogoUrl(payload.data.logoUrl);
      notifyBrandingUpdated();
      setMessage("Logo enregistré");
      formElement.reset();
    } else {
      setMessage(payload.error);
    }
  };

  return (
    <section className="w-full max-w-3xl mx-auto px-4 py-6 text-gray-900 dark:text-white flex flex-col gap-6">
      <PageIntro title="À quoi servent les paramètres ?">
        <p>
          Cet écran identifie votre société dans le logiciel. C&apos;est la
          fiche de l&apos;exploitant, utilisée pour l&apos;identité, la marque
          et les sauvegardes.
        </p>
        <p>
          Vous pouvez y changer le nom et le logo affichés, les coordonnées
          légales, puis télécharger une sauvegarde de toute la base.
        </p>
      </PageIntro>

      <form onSubmit={onSubmit} className="bg-slate-800 text-white rounded-md p-4 flex flex-col gap-4">
        <h2 className="font-semibold">Identité de l&apos;exploitant</h2>
        <SectionHelp
          summary="Ces informations alimentent l'en-tête, les emails clients et les mentions légales."
          details="Le nom de la société s'affiche en haut de l'application. L'adresse, le SIRET et l'email apparaissent sur les pages légales. Le référent données est le contact pour toute question RGPD."
        />
        <CompanyFields values={company} onChange={onChange} />
        <button className="bg-orange-500 rounded px-4 py-2 w-fit">Enregistrer</button>
      </form>

      <form onSubmit={onLogo} className="bg-slate-800 text-white rounded-md p-4 flex flex-col gap-3">
        <h2 className="font-semibold">Logo de la société</h2>
        <SectionHelp
          summary="Le logo s'affiche à côté du nom, dans l'en-tête."
          details="Choisissez une image PNG, JPEG, WebP ou GIF. Elle remplace le logo actuel dès l'enregistrement."
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt="Logo"
          className="h-16 w-16 object-contain bg-slate-900 rounded"
          onError={() => setLogoUrl("/img/Easylis.png")}
        />
        <input type="file" name="logo" accept="image/png,image/jpeg,image/webp,image/gif" required />
        <button className="bg-sky-700 rounded px-4 py-2 w-fit">Mettre à jour le logo</button>
      </form>

      <section className="bg-slate-800 text-white rounded-md p-4 flex flex-col gap-3">
        <h2 className="font-semibold">Sauvegardes et exports</h2>
        <SectionHelp
          summary="Sortez vos données du logiciel : une copie complète, ou un fichier lisible."
          details="La sauvegarde ZIP contient toute la base et les fichiers locaux. L'export JSON est plus simple à ouvrir, sans mots de passe ni jetons Google. Dans les deux cas, le fichier contient des données personnelles : gardez-le hors ligne."
        />
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            className="bg-orange-500 rounded px-4 py-2 w-fit disabled:opacity-60"
            disabled={backupBusy !== null}
            onClick={() => downloadFile("/api/settings/backup", "backup")}
          >
            {backupBusy === "backup" ? "Préparation..." : "Télécharger la sauvegarde"}
          </button>
          <button
            type="button"
            className="bg-sky-700 rounded px-4 py-2 w-fit disabled:opacity-60"
            disabled={backupBusy !== null}
            onClick={() => downloadFile("/api/settings/export", "export")}
          >
            {backupBusy === "export" ? "Préparation..." : "Exporter les données"}
          </button>
        </div>
      </section>

      {message && <p>{message}</p>}
    </section>
  );

  async function downloadFile(url: string, kind: "backup" | "export") {
    setBackupBusy(kind);
    setMessage(null);
    try {
      const response = await fetch(url);
      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setMessage(payload?.error || "Téléchargement impossible");
        return;
      }
      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename="([^"]+)"/);
      const filename =
        match?.[1] ||
        (kind === "backup" ? "easylis-sauvegarde.zip" : "easylis-export.json");
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(objectUrl);
      setMessage(
        kind === "backup" ? "Sauvegarde téléchargée" : "Export des données téléchargé"
      );
    } catch {
      setMessage("Téléchargement impossible");
    } finally {
      setBackupBusy(null);
    }
  }
}
