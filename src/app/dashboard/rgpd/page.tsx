"use client";

import { FormEvent, useEffect, useState } from "react";

type RequestItem = {
  _id: string;
  email: string;
  requestType: string;
  status: string;
  dueAt: string;
  message?: string | null;
};

/**
 * Tableau de bord de suivi RGPD.
 */
export default function RgpdDashboardPage() {
  const [overview, setOverview] = useState({
    pendingRequests: 0,
    overdueRequests: 0,
    missingConsent: 0,
  });
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [audit, setAudit] = useState<Array<{ _id: string; action: string; createdAt: string; details?: string }>>([]);
  const [exportJson, setExportJson] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const load = async () => {
    const [overviewRes, requestsRes, auditRes] = await Promise.all([
      fetch("/api/rgpd/overview"),
      fetch("/api/rgpd/requests"),
      fetch("/api/rgpd/audit"),
    ]);
    const overviewJson = await overviewRes.json();
    const requestsJson = await requestsRes.json();
    const auditJson = await auditRes.json();
    if (overviewJson.success) setOverview(overviewJson.data);
    if (requestsJson.success) setRequests(requestsJson.data);
    if (auditJson.success) setAudit(auditJson.data);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await fetch("/api/rgpd/requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await load();
  };

  const onExport = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") || "");
    const response = await fetch(`/api/rgpd/export?email=${encodeURIComponent(email)}`);
    const payload = await response.json();
    setExportJson(JSON.stringify(payload.data, null, 2));
  };

  const onErase = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") || "");
    if (!window.confirm(`Anonymiser les données de ${email} ?`)) return;
    const response = await fetch("/api/rgpd/erase", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const payload = await response.json();
    setMessage(
      payload.success
        ? `${payload.data.bookingsAnonymized} réservation(s) anonymisée(s)`
        : payload.error
    );
    await load();
  };

  const runRetention = async () => {
    const response = await fetch("/api/rgpd/retention", { method: "POST" });
    const payload = await response.json();
    setMessage(payload.success ? JSON.stringify(payload.data) : payload.error);
    await load();
  };

  return (
    <section className="w-full max-w-5xl mx-auto px-4 py-6 text-white flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Suivi RGPD</h1>
      <div className="grid md:grid-cols-3 gap-3">
        <div className="bg-slate-800 rounded-md p-4">Demandes ouvertes : {overview.pendingRequests}</div>
        <div className="bg-slate-800 rounded-md p-4">Demandes en retard : {overview.overdueRequests}</div>
        <div className="bg-slate-800 rounded-md p-4">Réservations sans consentement tracé : {overview.missingConsent}</div>
      </div>

      <div className="bg-slate-800 rounded-md p-4 flex flex-col gap-3">
        <h2 className="font-semibold">Demandes</h2>
        {requests.map((item) => (
          <div key={item._id} className="border border-slate-600 rounded-md p-3 flex flex-col gap-2">
            <p>
              {item.email} — {item.requestType} — {item.status} — échéance{" "}
              {new Date(item.dueAt).toLocaleDateString("fr-FR")}
            </p>
            {item.message && <p className="text-sm opacity-80">{item.message}</p>}
            <div className="flex gap-2">
              <button className="bg-sky-700 px-3 py-1 rounded" onClick={() => updateStatus(item._id, "in_progress")}>
                En cours
              </button>
              <button className="bg-green-700 px-3 py-1 rounded" onClick={() => updateStatus(item._id, "completed")}>
                Clôturer
              </button>
              <button className="bg-red-700 px-3 py-1 rounded" onClick={() => updateStatus(item._id, "refused")}>
                Refuser
              </button>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={onExport} className="bg-slate-800 rounded-md p-4 flex flex-col gap-2">
        <h2 className="font-semibold">Export / accès</h2>
        <input name="email" type="email" required placeholder="Email de la personne" className="rounded px-3 py-2 text-gray-800" />
        <button className="bg-orange-500 rounded px-3 py-2 w-fit">Exporter</button>
        {exportJson && <pre className="text-xs overflow-auto max-h-64 bg-slate-950 p-3">{exportJson}</pre>}
      </form>

      <form onSubmit={onErase} className="bg-slate-800 rounded-md p-4 flex flex-col gap-2">
        <h2 className="font-semibold">Effacement / anonymisation</h2>
        <input name="email" type="email" required placeholder="Email de la personne" className="rounded px-3 py-2 text-gray-800" />
        <button className="bg-red-600 rounded px-3 py-2 w-fit">Anonymiser</button>
      </form>

      <div className="bg-slate-800 rounded-md p-4">
        <h2 className="font-semibold mb-2">Conservation</h2>
        <button className="bg-sky-700 rounded px-3 py-2" onClick={runRetention}>
          Lancer la politique de conservation
        </button>
      </div>

      {message && <p>{message}</p>}

      <div className="bg-slate-800 rounded-md p-4">
        <h2 className="font-semibold mb-2">Journal d&apos;audit</h2>
        <ul className="text-sm flex flex-col gap-1">
          {audit.map((item) => (
            <li key={item._id}>
              {new Date(item.createdAt).toLocaleString("fr-FR")} — {item.action} {item.details || ""}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
