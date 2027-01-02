"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  NOTIFICATIONS_CHANGED_EVENT,
  dismissNotificationBanner,
  getNotificationRegistration,
  isCurrentBrowserSubscribed,
  isNotificationBannerDismissed,
  subscribeCurrentBrowser,
} from "@/libs/notifications/client";

type NotificationStatus = {
  eligible: boolean;
  configured: boolean;
  publicKey: string | null;
};

/**
 * Bandeau d'activation. S'il est refusé, la cloche du Menu reste disponible.
 */
export function NotificationCenter() {
  const { status } = useSession();
  const [info, setInfo] = useState<NotificationStatus | null>(null);
  const [subscribed, setSubscribed] = useState(true);
  const [dismissed, setDismissed] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [tourOpen, setTourOpen] = useState(false);

  const refresh = useCallback(async () => {
    try {
      await getNotificationRegistration();
      const response = await fetch("/api/notifications");
      const payload = await response.json();
      if (!payload?.success) return;
      setInfo(payload.data);
      setSubscribed(await isCurrentBrowserSubscribed());
      setDismissed(isNotificationBannerDismissed());
    } catch {
      setInfo(null);
    }
  }, []);

  useEffect(() => {
    const syncTour = () => {
      setTourOpen(Boolean(document.querySelector("[data-tour-overlay]")));
    };
    syncTour();
    const observer = new MutationObserver(syncTour);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (status !== "authenticated") return;
    void refresh();
    const onChange = () => {
      void refresh();
    };
    window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, onChange);
  }, [refresh, status]);

  if (
    tourOpen ||
    dismissed ||
    subscribed ||
    status !== "authenticated" ||
    !info?.eligible ||
    !info.configured ||
    !info.publicKey
  ) {
    return null;
  }

  const enable = async () => {
    if (!info.publicKey) return;
    setBusy(true);
    setMessage(null);
    try {
      const ok = await subscribeCurrentBrowser(info.publicKey);
      if (!ok) {
        setMessage(
          "Les notifications n'ont pas pu être activées. Vous pourrez réessayer avec la cloche du Menu."
        );
        return;
      }
      setSubscribed(true);
    } catch {
      setMessage(
        "Les notifications n'ont pas pu être activées. Vous pourrez réessayer avec la cloche du Menu."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full mb-4 rounded-md border border-orange-400/70 bg-slate-900 px-4 py-3 text-white shadow-md">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold">Activer les notifications de réservation ?</p>
          <p className="mt-1 text-sm leading-6 text-slate-100">
            Une demande du site pourra alors vous prévenir sur cet appareil.
            Vous pourrez aussi le faire plus tard avec la cloche du Menu.
          </p>
          {message && <p className="mt-1 text-sm text-orange-300">{message}</p>}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            className="text-sm text-slate-300 underline"
            onClick={() => {
              dismissNotificationBanner();
              setDismissed(true);
            }}
          >
            Refuser
          </button>
          <button
            type="button"
            className="rounded bg-orange-500 px-3 py-1.5 text-sm font-semibold disabled:opacity-60"
            onClick={() => void enable()}
            disabled={busy}
          >
            {busy ? "Activation..." : "Activer"}
          </button>
        </div>
      </div>
    </div>
  );
}
