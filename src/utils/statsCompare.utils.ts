import { ICustomerSession, ISessionWithDetails } from "@/types";
import { formatDate, getMonthValue } from "@/utils/date.utils";

/** Décalage d'année comparée : 1 = N-1, 2 = N-2. */
export type ComparisonOffset = 1 | 2;

/** Interrupteurs de comparaison annuelle. */
export type YearCompareFlags = {
  n1: boolean;
  n2: boolean;
};

/** Point d'un graphique temporel, avec les séries N-1 et N-2. */
export type StatsChartPoint = {
  name: string;
  date?: string;
  chiffre_affaire: number;
  sessions: number;
  clients: number;
  chiffre_affaire_n1: number;
  sessions_n1: number;
  clients_n1: number;
  chiffre_affaire_n2: number;
  sessions_n2: number;
  clients_n2: number;
};

/** Fréquentation d'un lieu, année en cours et années comparées. */
export type SpotComparePoint = {
  name: string;
  current: number;
  n1: number;
  n2: number;
};

/** Couleurs des métriques de l'année en cours. */
export const STATS_METRIC_COLORS = {
  chiffre_affaire: "#7c3aed",
  sessions: "#fb923c",
  clients: "#0ea5e9",
} as const;

/** Style des courbes et barres des années comparées. */
export const YEAR_COMPARE_STYLES = {
  n1: {
    dash: "7 4",
    colors: {
      chiffre_affaire: "#f59e0b",
      sessions: "#fb7185",
      clients: "#fbbf24",
    },
  },
  n2: {
    dash: "2 5",
    colors: {
      chiffre_affaire: "#94a3b8",
      sessions: "#64748b",
      clients: "#cbd5e1",
    },
  },
} as const;

const EMPTY_COMPARE: Pick<
  StatsChartPoint,
  | "chiffre_affaire_n1"
  | "sessions_n1"
  | "clients_n1"
  | "chiffre_affaire_n2"
  | "sessions_n2"
  | "clients_n2"
> = {
  chiffre_affaire_n1: 0,
  sessions_n1: 0,
  clients_n1: 0,
  chiffre_affaire_n2: 0,
  sessions_n2: 0,
  clients_n2: 0,
};

/**
 * Indique si une session entre dans les statistiques (hors archivées).
 */
export function isStatsSession(session: ISessionWithDetails): boolean {
  return session.status !== "Archived";
}

/**
 * Calcule le CA et le nombre de clients d'une session, hors annulations.
 * Aligné sur les graphiques du dashboard : `people_list` compte les clients.
 */
export function calculateChartSessionMetrics(
  customerSessions: ICustomerSession[]
): { revenue: number; clients: number } {
  return customerSessions.reduce(
    (acc, customerSession) => {
      if (customerSession.status !== "Canceled") {
        return {
          revenue: acc.revenue + customerSession.price_total,
          clients: acc.clients + customerSession.people_list.length,
        };
      }
      return acc;
    },
    { revenue: 0, clients: 0 }
  );
}

/**
 * Décale une date d'un nombre d'années en conservant mois et jour.
 * Un nombre positif recule dans le temps, un nombre négatif avance.
 * Retourne `null` si le jour n'existe pas (29 février hors année bissextile).
 */
export function shiftDateByYears(date: Date, years: number): Date | null {
  const shifted = new Date(
    date.getFullYear() - years,
    date.getMonth(),
    date.getDate()
  );
  if (
    shifted.getMonth() !== date.getMonth() ||
    shifted.getDate() !== date.getDate()
  ) {
    return null;
  }
  return shifted;
}

/**
 * Clé locale `YYYY-MM` d'une date.
 */
export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}`;
}

/**
 * Construit les 12 mois du graphique annuel, avec N-1 et N-2 alignés.
 *
 * En mode prévisionnel, la série commence au mois en cours.
 */
export function buildYearlyComparisonSeries(
  sessions: ISessionWithDetails[],
  options: {
    now?: Date;
    forecast?: boolean;
  } = {}
): StatsChartPoint[] {
  const now = options.now ?? new Date();
  const startMonth = options.forecast ? now.getMonth() : 0;
  const startYear = now.getFullYear();
  const buckets = new Map<string, StatsChartPoint>();

  for (let index = 0; index < 12; index += 1) {
    const date = new Date(startYear, startMonth + index, 1);
    buckets.set(monthKey(date), {
      name: `${getMonthValue(date.getMonth())} ${date.getFullYear()}`,
      chiffre_affaire: 0,
      sessions: 0,
      clients: 0,
      ...EMPTY_COMPARE,
    });
  }

  for (const session of sessions) {
    if (!isStatsSession(session)) continue;
    const sessionDate = new Date(session.date);
    const currentKey = monthKey(sessionDate);
    const metrics = calculateChartSessionMetrics(session.customerSessions);

    const current = buckets.get(currentKey);
    if (current) {
      current.chiffre_affaire += metrics.revenue;
      current.sessions += 1;
      current.clients += metrics.clients;
      continue;
    }

    for (const offset of [1, 2] as ComparisonOffset[]) {
      const compared = shiftDateByYears(sessionDate, -offset);
      if (!compared) continue;
      const point = buckets.get(monthKey(compared));
      if (!point) continue;
      if (offset === 1) {
        point.chiffre_affaire_n1 += metrics.revenue;
        point.sessions_n1 += 1;
        point.clients_n1 += metrics.clients;
      } else {
        point.chiffre_affaire_n2 += metrics.revenue;
        point.sessions_n2 += 1;
        point.clients_n2 += metrics.clients;
      }
    }
  }

  return Array.from(buckets.values());
}

/**
 * Construit les 31 jours du graphique mensuel, avec les mêmes jours en N-1 et N-2.
 *
 * En mode prévisionnel, la série commence aujourd'hui.
 */
export function buildMonthlyComparisonSeries(
  sessions: ISessionWithDetails[],
  options: {
    now?: Date;
    forecast?: boolean;
  } = {}
): StatsChartPoint[] {
  const now = options.now ?? new Date();
  const startDate = options.forecast
    ? new Date(now.getFullYear(), now.getMonth(), now.getDate())
    : new Date(now.getFullYear(), now.getMonth(), 1);

  const buckets = new Map<string, StatsChartPoint>();
  const displayedDates: Date[] = [];

  for (let index = 0; index < 31; index += 1) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);
    displayedDates.push(date);
    const dateKey = formatDate(date);
    buckets.set(dateKey, {
      name: date.getDate().toString(),
      date: dateKey,
      chiffre_affaire: 0,
      sessions: 0,
      clients: 0,
      ...EMPTY_COMPARE,
    });
  }

  const lookup = new Map<string, { point: StatsChartPoint; offset: 0 | ComparisonOffset }>();
  for (const date of displayedDates) {
    const point = buckets.get(formatDate(date));
    if (!point) continue;
    lookup.set(formatDate(date), { point, offset: 0 });
    for (const offset of [1, 2] as ComparisonOffset[]) {
      const compared = shiftDateByYears(date, offset);
      if (!compared) continue;
      lookup.set(formatDate(compared), { point, offset });
    }
  }

  for (const session of sessions) {
    if (!isStatsSession(session)) continue;
    const sessionDate = new Date(session.date);
    const match = lookup.get(formatDate(sessionDate));
    if (!match) continue;
    const metrics = calculateChartSessionMetrics(session.customerSessions);
    if (match.offset === 0) {
      match.point.chiffre_affaire += metrics.revenue;
      match.point.sessions += 1;
      match.point.clients += metrics.clients;
    } else if (match.offset === 1) {
      match.point.chiffre_affaire_n1 += metrics.revenue;
      match.point.sessions_n1 += 1;
      match.point.clients_n1 += metrics.clients;
    } else {
      match.point.chiffre_affaire_n2 += metrics.revenue;
      match.point.sessions_n2 += 1;
      match.point.clients_n2 += metrics.clients;
    }
  }

  return displayedDates.map((date) => buckets.get(formatDate(date))!);
}

/**
 * Compte les sessions par lieu pour l'année en cours, N-1 et N-2.
 * Les lieux sont triés par fréquentation de l'année en cours.
 */
export function buildSpotYearComparison(
  sessions: ISessionWithDetails[],
  options: { now?: Date } = {}
): SpotComparePoint[] {
  const year = (options.now ?? new Date()).getFullYear();
  const counts = new Map<string, SpotComparePoint>();

  const ensure = (name: string) => {
    const existing = counts.get(name);
    if (existing) return existing;
    const created = { name, current: 0, n1: 0, n2: 0 };
    counts.set(name, created);
    return created;
  };

  for (const session of sessions) {
    if (!isStatsSession(session)) continue;
    const sessionYear = new Date(session.date).getFullYear();
    const offset = year - sessionYear;
    if (offset < 0 || offset > 2) continue;
    const point = ensure(session.spot.name);
    if (offset === 0) point.current += 1;
    if (offset === 1) point.n1 += 1;
    if (offset === 2) point.n2 += 1;
  }

  return Array.from(counts.values()).sort((left, right) => {
    if (right.current !== left.current) return right.current - left.current;
    if (right.n1 !== left.n1) return right.n1 - left.n1;
    return right.n2 - left.n2;
  });
}

/**
 * Totaux CA / sessions / clients d'une série temporelle (année en cours uniquement).
 */
export function sumStatsChartPoints(points: StatsChartPoint[]): {
  chiffre_affaire: number;
  sessions: number;
  clients: number;
} {
  return points.reduce(
    (acc, point) => ({
      chiffre_affaire: acc.chiffre_affaire + point.chiffre_affaire,
      sessions: acc.sessions + point.sessions,
      clients: acc.clients + point.clients,
    }),
    { chiffre_affaire: 0, sessions: 0, clients: 0 }
  );
}
