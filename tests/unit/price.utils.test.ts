import { describe, expect, it } from "vitest";
import {
  calculateSessionIncome,
  calculateSessionsIncome,
} from "@/utils/price.utils";
import type { ICustomerSession, ISessionWithDetails } from "@/types";

const customer = (
  price_total: number,
  status: ICustomerSession["status"]
): ICustomerSession =>
  ({
    price_total,
    status,
  }) as ICustomerSession;

const session = (
  customerSessions: ICustomerSession[]
): ISessionWithDetails =>
  ({
    customerSessions,
  }) as ISessionWithDetails;

describe("price.utils", () => {
  it("ignore les réservations annulées et les montants nuls", () => {
    const result = calculateSessionIncome(
      session([
        customer(50, "Validated"),
        customer(30, "Canceled"),
        customer(0, "Validated"),
        customer(20, "Waiting"),
      ])
    );

    expect(result).toBe(70);
  });

  it("additionne le chiffre d'affaires de plusieurs sessions", () => {
    const result = calculateSessionsIncome([
      session([customer(40, "Validated")]),
      session([customer(10, "Waiting")]),
    ]);

    expect(result).toBe(50);
  });
});
