"use client";

import { FormEvent, useEffect, useState } from "react";
import { PageIntro, SectionHelp } from "@/components/feedback/HelpNotice";

type RequestItem = {
  _id: string;
  email: string;
  requestType: string;
  status: string;
  dueAt: string;
  message?: string | null;
};

const REQUEST_TYPE_LABELS: Record<string, string> = {
  access: "Accès",
  rectification: "Rectification",
  erasure: "Effacement",
  portability: "Portabilité",
  opposition: "Opposition",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "En attente",
  in_progress: "En cours",
  completed: "Clôturée",
  refused: "Refusée",
};

const AUDIT_LABELS: Record<string, string> = {
  "request.created": "Nouvelle demande",
  "request.updated": "Demande mise à jour",
  "subject.export": "Export d'un dossier",
  "subject.erasure": "Anonymisation",
  "retention.run": "Conservation appliquée",
  "data.export": "Export des données",
  "backup.download": "Sauvegarde téléchargée",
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

  const fieldClass =
    "rounded border border-gray-300 bg-white px-3 py-2 text-gray-800";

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
    const formElement = event.currentTarget;
    const email = String(new FormData(formElement).get("email") || "");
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
    setMessage(
      payload.success
        ? "Politique de conservation appliquée."
        : payload.error
    );
    await load();
  };

  return (
    <section className="w-full max-w-5xl mx-auto px-4 py-6 text-gray-900 dark:text-white flex flex-col gap-6">
      <PageIntro title="À quoi sert le suivi RGPD ?">
        <p>
          Le RGPD, c&apos;est le droit des personnes sur leurs données
          personnelles. Un client peut demander à voir, corriger ou supprimer
          ce que vous avez sur lui. Vous avez 30 jours pour répondre.
        </p>
        <p>
          Cet écran sert à suivre ces demandes, retrouver le dossier d&apos;une
          personne, anonymiser ses informations, et appliquer les durées de
          conservation.
        </p>
      </PageIntro>

      <div className="grid md:grid-cols-3 gap-3">
        <div className="bg-slate-800 text-white rounded-md p-4">
          <p>Demandes ouvertes : {overview.pendingRequests}</p>
          <p className="text-xs opacity-70 mt-1">Demandes pas encore clôturées.</p>
        </div>
        <div className="bg-slate-800 text-white rounded-md p-4">
          <p>Demandes en retard : {overview.overdueRequests}</p>
          <p className="text-xs opacity-70 mt-1">Délai de 30 jours dépassé.</p>
        </div>
        <div className="bg-slate-800 text-white rounded-md p-4">
          <p>Réservations sans consentement tracé : {overview.missingConsent}</p>
          <p className="text-xs opacity-70 mt-1">Réservations sans accord de confidentialité enregistré.</p>
        </div>
      </div>

      <div className="bg-slate-800 text-white rounded-md p-4 flex flex-col gap-3">
        <h2 className="font-semibold">Demandes</h2>
        <SectionHelp
          summary="Ici arrivent les demandes envoyées depuis la page publique « Vos données »."
          details="Ouvrez la demande, traitez-la avec les outils plus bas (export, anonymisation), puis clôturez-la. Refusez seulement si la demande n'est pas recevable. L'échéance indique la date limite de réponse."
        />
        {requests.length === 0 && (
          <p className="text-sm opacity-80">Aucune demande pour le moment.</p>
        )}
        {requests.map((item) => (
          <div key={item._id} className="border border-slate-600 rounded-md p-3 flex flex-col gap-2">
            <p>
              {item.email} — {REQUEST_TYPE_LABELS[item.requestType] || item.requestType} —{" "}
              {STATUS_LABELS[item.status] || item.status} — échéance{" "}
              {new Date(item.dueAt).toLocaleDateString("fr-FR")}
            </p>
            {item.message && <p className="text-sm opacity-80">{item.message}</p>}
            <div className="flex flex-wrap gap-2">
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

      <form onSubmit={onExport} className="bg-slate-800 text-white rounded-md p-4 flex flex-col gap-2">
        <h2 className="font-semibold">Export / accès</h2>
        <SectionHelp
          summary="Saisissez l'email de la personne pour voir tout ce que le logiciel a sur elle."
          details="C'est ce que vous utilisez quand quelqu'un demande l'accès à ses données, ou une copie pour les emporter ailleurs. Le résultat s'affiche en dessous : réservations, emails, compte éventuel. Vous pouvez le copier pour le lui transmettre."
        />
        <input name="email" type="email" required placeholder="Email de la personne" className={fieldClass} />
        <button className="bg-orange-500 rounded px-3 py-2 w-fit">Exporter</button>
        {exportJson && <pre className="text-xs overflow-auto max-h-64 bg-slate-950 p-3">{exportJson}</pre>}
      </form>

      <form onSubmit={onErase} className="bg-slate-800 text-white rounded-md p-4 flex flex-col gap-2">
        <h2 className="font-semibold">Effacement / anonymisation</h2>
        <SectionHelp
          summary="Retire l'identité d'une personne, tout en gardant les montants utiles à la comptabilité."
          details="À utiliser quand quelqu'un demande l'effacement, ou quand les données ne doivent plus identifier la personne. L'action est confirmée avant d'être lancée. Les réservations restent, mais sans nom, email ni téléphone lisibles."
        />
        <input name="email" type="email" required placeholder="Email de la personne" className={fieldClass} />
        <button className="bg-red-600 rounded px-3 py-2 w-fit">Anonymiser</button>
      </form>

      <div className="bg-slate-800 text-white rounded-md p-4 flex flex-col gap-2">
        <h2 className="font-semibold">Conservation</h2>
        <SectionHelp
          summary="Applique automatiquement les durées de conservation prévues."
          details="Les identités clients sont anonymisées 3 ans après la session. Les journaux d'emails sont limités à 12 mois. Lancez cette action de temps en temps, par exemple une fois par mois."
        />
        <button className="bg-sky-700 rounded px-3 py-2 w-fit" onClick={runRetention}>
          Lancer la politique de conservation
        </button>
      </div>

      {message && <p>{message}</p>}

      <div className="bg-slate-800 text-white rounded-md p-4">
        <h2 className="font-semibold mb-2">Journal d&apos;audit</h2>
        <SectionHelp
          summary="Historique des actions faites sur cet écran : export, anonymisation, sauvegarde."
          details="Ce journal sert à prouver qui a fait quoi, et quand. Il ne montre pas le contenu des dossiers, seulement l'action."
        />
        <ul className="text-sm flex flex-col gap-1 mt-2">
          {audit.length === 0 && (
            <li className="opacity-80">Aucune action enregistrée pour le moment.</li>
          )}
          {audit.map((item) => (
            <li key={item._id}>
              {new Date(item.createdAt).toLocaleString("fr-FR")} —{" "}
              {AUDIT_LABELS[item.action] || item.action}{" "}
              {item.details
                ? REQUEST_TYPE_LABELS[item.details] ||
                  STATUS_LABELS[item.details] ||
                  item.details
                : ""}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
