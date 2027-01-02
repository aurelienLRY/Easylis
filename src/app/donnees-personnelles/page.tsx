"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

/**
 * Formulaire public d'exercice des droits RGPD.
 */
export default function PersonalDataRequestPage() {
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);
    setError(null);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const response = await fetch("/api/public/gdpr-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        requestType: form.get("requestType"),
        message: form.get("message"),
        website: form.get("website"),
      }),
    });
    const payload = await response.json();
    if (!response.ok || !payload.success) {
      setError(payload.error || "La demande n'a pas pu être enregistrée");
      return;
    }
    setStatus("Votre demande a été enregistrée. Nous vous répondrons sous 30 jours.");
    formElement.reset();
  };

  return (
    <section className="w-full max-w-xl mx-auto px-4 py-8 text-gray-900 dark:text-white">
      <h1 className="text-3xl font-semibold mb-4">Vos données personnelles</h1>
      <p className="text-sm mb-6">
        Utilisez ce formulaire pour demander l&apos;accès, la rectification,
        l&apos;effacement, la portabilité ou l&apos;opposition.{" "}
        <Link href="/confidentialite" className="underline">
          Politique de confidentialité
        </Link>
      </p>
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <input
          name="email"
          type="email"
          required
          placeholder="Votre email"
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-800 dark:border-slate-600"
        />
        <select
          name="requestType"
          required
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-800 dark:border-slate-600"
          defaultValue="access"
        >
          <option value="access">Accès</option>
          <option value="rectification">Rectification</option>
          <option value="erasure">Effacement</option>
          <option value="portability">Portabilité</option>
          <option value="opposition">Opposition</option>
        </select>
        <textarea
          name="message"
          placeholder="Précisions utiles"
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-800 min-h-28 dark:border-slate-600"
        />
        <input name="website" className="hidden" tabIndex={-1} autoComplete="off" />
        <button
          type="submit"
          className="bg-orange-500 hover:bg-orange-600 text-white rounded-md px-4 py-2"
        >
          Envoyer la demande
        </button>
      </form>
      {status && <p className="mt-4 text-green-700 dark:text-green-400">{status}</p>}
      {error && <p className="mt-4 text-red-600 dark:text-red-400">{error}</p>}
    </section>
  );
}
