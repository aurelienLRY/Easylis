"use client";

import { useEffect, useState } from "react";
import { ItemCard } from "@/components/cards/Items.Card";
import {
  subscribeCurrentBrowser,
  unsubscribeCurrentBrowser,
} from "@/libs/notifications/client";

type NotificationStatus = {
  eligible: boolean;
  configured: boolean;
  publicKey: string | null;
  deviceCount: number;
};

/**
 * Réglage des notifications du compte, navigateur par navigateur.
 */
export function NotificationSettings() {
  const [info, setInfo] = useState<NotificationStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const refresh = async () => {
    const response = await fetch("/api/notifications");
    const payload = await response.json();
    if (payload?.success) setInfo(payload.data);
  };

  useEffect(() => {
    refresh().catch(() => setInfo(null));
  }, []);

  if (!info) return null;

  if (!info.eligible) {
    return (
      <ItemCard className="w-full max-w-[1400px]">
        <p className="px-2 pb-3 text-sm">
          Ce compte ne reçoit pas les notifications de réservation.
        </p>
      </ItemCard>
    );
  }

  const enable = async () => {
    if (!info.publicKey) return;
    setBusy(true);
    setMessage(null);
    try {
      const ok = await subscribeCurrentBrowser(info.publicKey);
      setMessage(
        ok
          ? "Ce navigateur recevra les réservations en attente."
          : "Autorisez les notifications dans le navigateur, puis réessayez."
      );
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    setBusy(true);
    setMessage(null);
    try {
      await unsubscribeCurrentBrowser();
      setMessage("Ce navigateur ne recevra plus les notifications.");
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <ItemCard className="w-full max-w-[1400px]">
      <div className="px-2 pb-3">
        <p className="text-lg font-semibold">Notifications</p>
        <p className="mt-2 text-sm leading-6 opacity-90">
          Chaque navigateur, sur ordinateur ou téléphone, s&apos;enregistre sur
          votre compte. La cloche du Menu active ou coupe cet appareil, comme
          le thème sombre ou clair.
        </p>
        {!info.configured && (
          <p className="mt-2 text-sm text-orange-200">
            Les notifications push ne sont pas encore configurées sur ce serveur.
          </p>
        )}
        <p className="mt-2 text-sm">
          Appareils enregistrés sur ce compte : {info.deviceCount}
        </p>
        {message && <p className="mt-2 text-sm text-orange-200">{message}</p>}
        <div className="mt-3 flex flex-wrap gap-3">
          <button
            type="button"
            className="rounded bg-orange-500 px-3 py-1.5 text-sm font-semibold disabled:opacity-60"
            onClick={() => void enable()}
            disabled={busy || !info.configured}
          >
            Activer sur ce navigateur
          </button>
          <button
            type="button"
            className="rounded bg-slate-600 px-3 py-1.5 text-sm disabled:opacity-60"
            onClick={() => void disable()}
            disabled={busy}
          >
            Désactiver sur ce navigateur
          </button>
        </div>
      </div>
    </ItemCard>
  );
}
