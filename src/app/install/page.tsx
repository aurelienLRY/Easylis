"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { CompanyFields, type CompanyValues } from "@/components/settings/CompanyFields";

/**
 * Assistant de première installation.
 */
export default function InstallPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [company, setCompany] = useState<CompanyValues>({
    brandName: "Easylis",
    companyName: "",
    email: "",
    phone: "",
    address: "",
    siret: "",
    dpoEmail: "",
  });

  const onChange = (field: keyof CompanyValues, value: string) => {
    setCompany((current) => ({ ...current, [field]: value }));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/install", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...company,
        adminEmail: form.get("adminEmail"),
        adminPassword: form.get("adminPassword"),
        adminUsername: form.get("adminUsername"),
        adminLastName: form.get("adminLastName"),
        adminFirstName: form.get("adminFirstName"),
      }),
    });
    const payload = await response.json();
    setSubmitting(false);
    if (!response.ok || !payload.success) {
      setError(payload.error || "Installation impossible");
      return;
    }
    router.replace("/");
  };

  return (
    <section className="w-full max-w-3xl mx-auto px-4 py-8 text-white">
      <h1 className="text-3xl font-semibold mb-2">Première installation</h1>
      <p className="text-sm opacity-80 mb-6">
        Renseignez l&apos;identité de l&apos;exploitant et créez le compte gérant.
        Ces informations alimentent ensuite les mentions légales, les emails et les paramètres.
      </p>
      <form onSubmit={onSubmit} className="bg-slate-800 rounded-md p-4 flex flex-col gap-4">
        <CompanyFields values={company} onChange={onChange} />
        <h2 className="font-semibold mt-2">Compte gérant</h2>
        <div className="grid md:grid-cols-2 gap-3">
          <input name="adminUsername" required placeholder="Identifiant" className="rounded px-3 py-2 text-gray-800" />
          <input name="adminEmail" type="email" required placeholder="Email de connexion" className="rounded px-3 py-2 text-gray-800" />
          <input name="adminLastName" required placeholder="Nom" className="rounded px-3 py-2 text-gray-800" />
          <input name="adminFirstName" placeholder="Prénom" className="rounded px-3 py-2 text-gray-800" />
          <input name="adminPassword" type="password" required minLength={8} placeholder="Mot de passe" className="rounded px-3 py-2 text-gray-800 md:col-span-2" />
        </div>
        {error && <p className="text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="bg-orange-500 hover:bg-orange-600 rounded px-4 py-2 w-fit"
        >
          {submitting ? "Installation..." : "Installer"}
        </button>
      </form>
    </section>
  );
}
