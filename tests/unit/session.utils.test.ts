import { describe, expect, it } from "vitest";
import {
  calculateInscrit,
  calculateNumberOfSessions,
  classifyActivities,
  classifySpots,
  filterSessionsForDashboard,
  getSessionByStatus,
} from "@/utils/session.utils";
import type { ICustomerSession, ISessionWithDetails } from "@/types";

/**
 * Construit une session de test minimale pour les utilitaires dashboard.
 */
const makeSession = (
  overrides: Partial<ISessionWithDetails> & {
    customerSessions?: ICustomerSession[];
  } = {}
): ISessionWithDetails =>
  ({
    date: new Date(),
    status: "Actif",
    activity: { name: "Canoë" },
    spot: { name: "Gorges" },
    customerSessions: [],
    ...overrides,
  }) as ISessionWithDetails;

describe("session.utils", () => {
  it("compte les sessions du mois et de l'année en cours", () => {
    const now = new Date();
    const previousMonth = new Date(now);
    previousMonth.setMonth(now.getMonth() - 1);
    const lastYear = new Date(now);
    lastYear.setFullYear(now.getFullYear() - 1);

    expect(
      calculateNumberOfSessions(
        [makeSession({ date: now }), makeSession({ date: previousMonth })],
        "month"
      )
    ).toBe(1);
    expect(
      calculateNumberOfSessions(
        [makeSession({ date: now }), makeSession({ date: lastYear })],
        "year"
      )
    ).toBe(1);
  });

  it("additionne uniquement les inscrits validés", () => {
    const sessions = [
      makeSession({
        customerSessions: [
          { status: "Validated", number_of_people: 3 } as ICustomerSession,
          { status: "Waiting", number_of_people: 2 } as ICustomerSession,
        ],
      }),
    ];

    expect(calculateInscrit(sessions, "month")).toBe(3);
  });

  it("garde au plus 4 sessions actives à venir", () => {
    const future = (days: number) => {
      const date = new Date();
      date.setDate(date.getDate() + days);
      return date;
    };

    const sessions = [
      makeSession({ date: future(1) }),
      makeSession({ date: future(2) }),
      makeSession({ date: future(3) }),
      makeSession({ date: future(4) }),
      makeSession({ date: future(5) }),
      makeSession({ date: future(6), status: "Pending" }),
    ];

    expect(filterSessionsForDashboard(sessions)).toHaveLength(4);
  });

  it("classe spots, activités et statuts", () => {
    const sessions = [
      makeSession({ status: "Pending" }),
      makeSession({
        status: "Archived",
        activity: { name: "Via ferrata" } as ISessionWithDetails["activity"],
        spot: { name: "Cirque" } as ISessionWithDetails["spot"],
      }),
    ];

    expect(classifySpots(sessions)).toEqual({ Gorges: 1, Cirque: 1 });
    expect(classifyActivities(sessions)).toEqual({
      Canoë: 1,
      "Via ferrata": 1,
    });
    expect(getSessionByStatus(sessions, "Pending")).toBe(1);
  });
});
