"use client";

import { useCallback, useEffect, useState } from "react";
import { Tooltip } from "antd";
import { IoNotifications, IoNotificationsOff } from "react-icons/io5";
import {
  NOTIFICATIONS_CHANGED_EVENT,
  isCurrentBrowserSubscribed,
  subscribeCurrentBrowser,
  unsubscribeCurrentBrowser,
} from "@/libs/notifications/client";

/**
 * Cloche du Menu : active ou coupe les notifications de ce navigateur,
 * comme le sélecteur sombre / clair.
 */
export function NotificationToggle() {
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const [publicKey, setPublicKey] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/notifications");
      const payload = await response.json();
      if (!payload?.success || !payload.data?.eligible || !payload.data?.configured) {
        setVisible(false);
        return;
      }
      setPublicKey(payload.data.publicKey);
      setVisible(true);
      setEnabled(await isCurrentBrowserSubscribed());
    } catch {
      setVisible(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const onChange = () => {
      void refresh();
    };
    window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, onChange);
  }, [refresh]);

  if (!visible) return null;

  const toggle = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (enabled) {
        await unsubscribeCurrentBrowser();
        setEnabled(false);
        return;
      }
      if (!publicKey) return;
      const ok = await subscribeCurrentBrowser(publicKey);
      setEnabled(ok);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Tooltip title={enabled ? "Désactiver les notifications" : "Activer les notifications"}>
      <div className="relative p-1" data-tour="notification-bell">
        <input
          id="notification-switch"
          className="absolute w-full h-full opacity-0 m-0 cursor-pointer"
          name="notification-switch"
          type="checkbox"
          checked={enabled}
          disabled={busy}
          onChange={() => void toggle()}
        />
        <label
          className={`block relative w-12 h-6 rounded-full transition duration-400 ${
            enabled ? "bg-orange-600" : "bg-slate-500"
          }`}
          htmlFor="notification-switch"
        >
          <span
            className={`absolute top-0 left-0 w-6 h-6 bg-white text-black rounded-full flex items-center justify-center transition duration-400 ${
              enabled ? "translate-x-full bg-gray-900 text-orange-300" : ""
            }`}
          >
            {enabled ? <IoNotifications /> : <IoNotificationsOff />}
          </span>
        </label>
      </div>
    </Tooltip>
  );
}
