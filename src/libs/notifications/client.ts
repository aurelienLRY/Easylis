export const NOTIFICATIONS_CHANGED_EVENT = "easylis:notifications-changed";
export const NOTIFICATIONS_BANNER_KEY = "easylis.notifications.bannerDismissed";

/**
 * Prévient le bandeau et la cloche qu'un navigateur vient d'être activé ou retiré.
 */
export function dispatchNotificationsChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED_EVENT));
}

/**
 * Indique si le bandeau d'activation a déjà été refusé sur ce navigateur.
 */
export function isNotificationBannerDismissed(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(NOTIFICATIONS_BANNER_KEY) === "1";
}

/**
 * Mémorise le refus du bandeau. La cloche du Menu reste disponible.
 */
export function dismissNotificationBanner(): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(NOTIFICATIONS_BANNER_KEY, "1");
  dispatchNotificationsChanged();
}

/**
 * Rouvre la possibilité d'afficher le bandeau, par exemple après une désactivation.
 */
export function resetNotificationBannerDismissed(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(NOTIFICATIONS_BANNER_KEY);
}

/**
 * Convertit une clé VAPID base64 URL en Uint8Array pour PushManager.
 */
export function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(new ArrayBuffer(rawData.length));
  for (let index = 0; index < rawData.length; index += 1) {
    outputArray[index] = rawData.charCodeAt(index);
  }
  return outputArray;
}

/**
 * Récupère le service worker déjà actif, ou enregistre celui des notifications.
 */
export async function getNotificationRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }

  const existing = await navigator.serviceWorker.getRegistration("/");
  if (existing) return existing;
  return navigator.serviceWorker.register("/notification-sw.js", { scope: "/" });
}

/**
 * Abonne le navigateur courant et l'enregistre sur le compte.
 */
export async function subscribeCurrentBrowser(publicKey: string): Promise<boolean> {
  const registration = await getNotificationRegistration();
  if (!registration) return false;

  const permission = await Notification.requestPermission();
  if (permission !== "granted") return false;

  const subscription =
    (await registration.pushManager.getSubscription()) ||
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    }));

  const response = await fetch("/api/notifications", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription }),
  });
  if (response.ok) {
    resetNotificationBannerDismissed();
    dispatchNotificationsChanged();
  }
  return response.ok;
}

/**
 * Indique si ce navigateur est déjà abonné aux notifications.
 */
export async function isCurrentBrowserSubscribed(): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return false;
  }
  if (Notification.permission !== "granted") return false;
  const registration = await getNotificationRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  return Boolean(subscription);
}

/**
 * Désabonne le navigateur courant, par exemple à la déconnexion.
 */
export async function unsubscribeCurrentBrowser(): Promise<void> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }

  const registration = await navigator.serviceWorker.getRegistration("/");
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) return;

  await fetch("/api/notifications", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ endpoint: subscription.endpoint }),
  }).catch(() => undefined);

  await subscription.unsubscribe().catch(() => undefined);
  dispatchNotificationsChanged();
}
