import { describe, expect, it } from "vitest";
import {
  countAllWaitingCustomers,
  customerIsCancelled,
  customerIsWaiting,
  customerWaitingCount,
  getCustomerStatusDisplay,
  typeOfReservation,
} from "@/utils/customer.utils";
import type { ICustomerSession, ISessionWithDetails } from "@/types";

const customer = (status: ICustomerSession["status"]): ICustomerSession =>
  ({ status }) as ICustomerSession;

describe("customer.utils", () => {
  it("détecte les clients annulés ou en attente", () => {
    expect(customerIsCancelled([customer("Canceled"), customer("Canceled")])).toBe(
      true
    );
    expect(customerIsWaiting([customer("Validated"), customer("Waiting")])).toBe(
      true
    );
    expect(customerWaitingCount([customer("Waiting"), customer("Waiting")])).toBe(
      2
    );
  });

  it("retourne le libellé de statut et le type de réservation", () => {
    expect(getCustomerStatusDisplay("Validated").name).toBe("Validé");
    expect(typeOfReservation("ByWeb")).toBe("site web");
    expect(typeOfReservation("unknown")).toBe("Inconnu");
  });

  it("compte tous les clients en attente sur plusieurs sessions", () => {
    const sessions = [
      {
        customerSessions: [customer("Waiting"), customer("Validated")],
      },
      {
        customerSessions: [customer("Waiting")],
      },
    ] as ISessionWithDetails[];

    expect(countAllWaitingCustomers(sessions)).toBe(2);
  });
});
