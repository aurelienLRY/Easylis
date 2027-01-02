import { describe, expect, it } from "vitest";
import {
  buildPendingBookingNotification,
  canReceiveStaffNotifications,
  isValidPushSubscription,
} from "@/utils/notification.utils";

describe("notifications métier", () => {
  it("prévient le gérant et le salarié", () => {
    expect(canReceiveStaffNotifications("GERANT")).toBe(true);
    expect(canReceiveStaffNotifications("SALARIE")).toBe(true);
  });

  it("n'envoie rien au super admin ni à un rôle vide", () => {
    expect(canReceiveStaffNotifications("SUPER_ADMIN")).toBe(false);
    expect(canReceiveStaffNotifications("DEVELOPPEUR")).toBe(false);
    expect(canReceiveStaffNotifications(null)).toBe(false);
  });

  it("décrit une réservation web en attente", () => {
    const payload = buildPendingBookingNotification();
    expect(payload.title).toMatch(/attente/i);
    expect(payload.url).toBe("/dashboard/booking");
  });

  it("refuse un abonnement navigateur incomplet", () => {
    expect(isValidPushSubscription({})).toBe(false);
    expect(
      isValidPushSubscription({
        endpoint: "https://push.example.com/abc",
        keys: { p256dh: "abc", auth: "def" },
      })
    ).toBe(true);
  });
});
