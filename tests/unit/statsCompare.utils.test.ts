import { describe, expect, it } from "vitest";
import {
  buildMonthlyComparisonSeries,
  buildSpotYearComparison,
  buildYearlyComparisonSeries,
  calculateChartSessionMetrics,
  shiftDateByYears,
} from "@/utils/statsCompare.utils";
import type { ICustomerSession, ISessionWithDetails } from "@/types";

/**
 * Construit une session de test pour les comparaisons statistiques.
 */
const makeSession = (
  overrides: Partial<ISessionWithDetails> & {
    customerSessions?: ICustomerSession[];
  } = {}
): ISessionWithDetails =>
  ({
    date: new Date("2027-01-04T09:00:00"),
    status: "Actif",
    activity: { name: "Canyoning découverte" },
    spot: { name: "Gorges du Banquet" },
    customerSessions: [
      {
        status: "Validated",
        price_total: 90,
        people_list: [{}, {}],
      } as ICustomerSession,
    ],
    ...overrides,
  }) as ISessionWithDetails;

describe("statsCompare.utils", () => {
  it("ignore les réservations annulées dans le CA et les clients", () => {
    expect(
      calculateChartSessionMetrics([
        {
          status: "Validated",
          price_total: 90,
          people_list: [{}, {}],
        } as ICustomerSession,
        {
          status: "Canceled",
          price_total: 50,
          people_list: [{}],
        } as ICustomerSession,
      ])
    ).toEqual({ revenue: 90, clients: 2 });
  });

  it("refuse le 29 février hors année bissextile", () => {
    expect(shiftDateByYears(new Date(2028, 1, 29), 1)).toBeNull();
    expect(shiftDateByYears(new Date(2028, 1, 29), 4)?.getFullYear()).toBe(2024);
  });

  it("aligne janvier N-1 et N-2 sur le graphique annuel", () => {
    const now = new Date(2027, 0, 15);
    const series = buildYearlyComparisonSeries(
      [
        makeSession({ date: new Date(2027, 0, 4) }),
        makeSession({
          date: new Date(2026, 0, 4),
          customerSessions: [
            {
              status: "Validated",
              price_total: 100,
              people_list: [{}],
            } as ICustomerSession,
          ],
        }),
        makeSession({
          date: new Date(2025, 0, 7),
          customerSessions: [
            {
              status: "Validated",
              price_total: 45,
              people_list: [{}, {}, {}],
            } as ICustomerSession,
          ],
        }),
        makeSession({ date: new Date(2027, 0, 8), status: "Archived" }),
      ],
      { now }
    );

    const january = series.find((point) => point.name.startsWith("Janvier"));
    expect(january?.chiffre_affaire).toBe(90);
    expect(january?.sessions).toBe(1);
    expect(january?.clients).toBe(2);
    expect(january?.chiffre_affaire_n1).toBe(100);
    expect(january?.sessions_n1).toBe(1);
    expect(january?.chiffre_affaire_n2).toBe(45);
    expect(january?.clients_n2).toBe(3);
  });

  it("aligne le même jour du mois pour N-1 et N-2", () => {
    const now = new Date(2027, 0, 15);
    const series = buildMonthlyComparisonSeries(
      [
        makeSession({ date: new Date(2027, 0, 4) }),
        makeSession({
          date: new Date(2026, 0, 4),
          customerSessions: [
            {
              status: "Validated",
              price_total: 100,
              people_list: [{}],
            } as ICustomerSession,
          ],
        }),
        makeSession({
          date: new Date(2025, 0, 4),
          customerSessions: [
            {
              status: "Validated",
              price_total: 50,
              people_list: [{}],
            } as ICustomerSession,
          ],
        }),
      ],
      { now }
    );

    const day = series.find((point) => point.date === "2027-01-04");
    expect(day?.chiffre_affaire).toBe(90);
    expect(day?.chiffre_affaire_n1).toBe(100);
    expect(day?.chiffre_affaire_n2).toBe(50);
  });

  it("compte les lieux par année et ignore les sessions trop anciennes", () => {
    const now = new Date(2027, 0, 15);
    const spots = buildSpotYearComparison(
      [
        makeSession({ date: new Date(2027, 0, 4) }),
        makeSession({
          date: new Date(2026, 5, 20),
          spot: { name: "Rocher de luppé" } as ISessionWithDetails["spot"],
        }),
        makeSession({
          date: new Date(2025, 0, 1),
          spot: { name: "Gorges du Banquet" } as ISessionWithDetails["spot"],
        }),
        makeSession({
          date: new Date(2024, 0, 1),
          spot: { name: "Ancien site" } as ISessionWithDetails["spot"],
        }),
      ],
      { now }
    );

    expect(spots).toEqual([
      { name: "Gorges du Banquet", current: 1, n1: 0, n2: 1 },
      { name: "Rocher de luppé", current: 0, n1: 1, n2: 0 },
    ]);
  });
});
