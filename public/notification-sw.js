/**
 * Service worker des notifications métier.
 * Affiche la push, puis ouvre Réservations au clic.
 * En développement il est enregistré seul ; en production le SW PWA l'importe.
 */

self.addEventListener("push", (event) => {
  let payload = {
    title: "Réservation en attente",
    body: "Une demande du site web attend une validation.",
    url: "/dashboard/booking",
    tag: "pending-website-booking",
  };

  try {
    if (event.data) {
      payload = { ...payload, ...event.data.json() };
    }
  } catch {
    /* garder le texte par défaut */
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      tag: payload.tag,
      data: { url: payload.url },
      icon: "/img/default-avatar.webp",
      badge: "/img/default-avatar.webp",
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || "/dashboard/booking";

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windows) => {
        for (const client of windows) {
          if (client.url.includes("/dashboard") && "focus" in client) {
            client.navigate(targetUrl);
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
        return undefined;
      })
  );
});
