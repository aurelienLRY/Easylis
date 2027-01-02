"use client";
import React, { useMemo, useState } from "react";
import {
  Area,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ItemCardInner, ItemContainer } from "@/components";
import { Switch } from "@nextui-org/react";
import { useSessionWithDetails } from "@/store";
import {
  STATS_METRIC_COLORS,
  YEAR_COMPARE_STYLES,
  buildMonthlyComparisonSeries,
  formatDateToLocaleDateString,
  sumStatsChartPoints,
  type StatsChartPoint,
} from "@/utils";
import { YearCompareToggles } from "@/components/graphics/YearCompareToggles";

interface ChartConfig {
  id: string;
  dataKey: keyof Pick<StatsChartPoint, "chiffre_affaire" | "sessions" | "clients">;
  name: string;
  color: string;
}

const CHART_CONFIG: ChartConfig[] = [
  {
    id: "1",
    dataKey: "chiffre_affaire",
    name: "Chiffre d'affaires",
    color: STATS_METRIC_COLORS.chiffre_affaire,
  },
  {
    id: "2",
    dataKey: "sessions",
    name: "Nombre de sessions",
    color: STATS_METRIC_COLORS.sessions,
  },
  {
    id: "3",
    dataKey: "clients",
    name: "Nombre de clients",
    color: STATS_METRIC_COLORS.clients,
  },
];

/**
 * Formate une valeur de tooltip : euros pour le CA, entier sinon.
 */
function formatChartValue(value: unknown, name: unknown) {
  const num = typeof value === "number" ? value : Number(value ?? 0);
  if (String(name).startsWith("Chiffre d'affaires")) {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(num);
  }
  return num;
}

/**
 * Graphique mensuel : aires du mois en cours, courbes pointillées N-1 / N-2.
 */
const Chart = ({
  data,
  year,
  compareN1,
  compareN2,
}: {
  data: StatsChartPoint[];
  year: number;
  compareN1: boolean;
  compareN2: boolean;
}) => (
  <div className="w-full h-[400px]">
    <ResponsiveContainer
      className="w-full h-full min-h-[300px] md:min-h-[400px]"
      minWidth={0}
    >
      <ComposedChart
        data={data}
        margin={{
          top: 10,
          right: 10,
          left: 10,
          bottom: 10,
        }}
      >
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip
          formatter={formatChartValue}
          labelFormatter={(_, payload) => {
            if (payload && payload[0]) {
              const point = payload[0].payload as StatsChartPoint;
              return `Date : ${formatDateToLocaleDateString(point.date || "")}`;
            }
            return "";
          }}
        />
        {CHART_CONFIG.map(({ id, dataKey, name, color }) => (
          <Area
            key={id}
            type="monotone"
            dataKey={dataKey}
            name={name}
            stackId={id}
            stroke={color}
            fill={color}
          />
        ))}
        {compareN1 &&
          CHART_CONFIG.map(({ dataKey, name }) => (
            <Line
              key={`${dataKey}-n1`}
              type="monotone"
              dataKey={`${dataKey}_n1`}
              name={`${name} ${year - 1}`}
              stroke={YEAR_COMPARE_STYLES.n1.colors[dataKey]}
              strokeDasharray={YEAR_COMPARE_STYLES.n1.dash}
              strokeWidth={2}
              dot={false}
            />
          ))}
        {compareN2 &&
          CHART_CONFIG.map(({ dataKey, name }) => (
            <Line
              key={`${dataKey}-n2`}
              type="monotone"
              dataKey={`${dataKey}_n2`}
              name={`${name} ${year - 2}`}
              stroke={YEAR_COMPARE_STYLES.n2.colors[dataKey]}
              strokeDasharray={YEAR_COMPARE_STYLES.n2.dash}
              strokeWidth={2}
              dot={false}
            />
          ))}
        <Legend />
      </ComposedChart>
    </ResponsiveContainer>
  </div>
);

/**
 * Panneau « Réalisées / Prévisionnelles du mois », avec comparaison N-1 et N-2.
 */
const ChartWithData = () => {
  const { SessionWithDetails } = useSessionWithDetails();
  const [showForecast, setShowForecast] = useState(false);
  const [compareN1, setCompareN1] = useState(false);
  const [compareN2, setCompareN2] = useState(false);
  const year = new Date().getFullYear();

  const chartData = useMemo(() => {
    try {
      return buildMonthlyComparisonSeries(SessionWithDetails, {
        forecast: showForecast,
      });
    } catch (error) {
      console.error("Erreur lors du calcul des données:", error);
      return [];
    }
  }, [SessionWithDetails, showForecast]);

  const totals = useMemo(() => sumStatsChartPoints(chartData), [chartData]);

  return (
    <ItemContainer
      title={` ${
        showForecast ? "Prévisionnelles d'un mois" : "Réalisées du mois"
      }`}
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-4 md:flex-row items-center justify-between">
          <div className="flex gap-4">
            {Object.entries(totals).map(([key, value]) => (
              <ItemCardInner key={key} className="p-3">
                <p className="text-sm text-gray-200">
                  {CHART_CONFIG.find((config) => config.dataKey === key)?.name}
                </p>
                <p className="text-lg font-semibold">
                  {key === "chiffre_affaire"
                    ? new Intl.NumberFormat("fr-FR", {
                        style: "currency",
                        currency: "EUR",
                      }).format(value)
                    : value}
                </p>
              </ItemCardInner>
            ))}
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-200">
                {showForecast ? "31 prochains jours" : "Mois en cours"}
              </span>
              <Switch
                defaultSelected={showForecast}
                size="md"
                color="primary"
                onValueChange={setShowForecast}
                aria-label="Toggle forecast view"
              >
                {showForecast ? "À partir d'aujourd'hui" : "Mois en cours"}
              </Switch>
            </div>
            <YearCompareToggles
              year={year}
              n1={compareN1}
              n2={compareN2}
              onN1Change={setCompareN1}
              onN2Change={setCompareN2}
            />
          </div>
        </div>

        <Chart
          data={chartData}
          year={year}
          compareN1={compareN1}
          compareN2={compareN2}
        />
      </div>
    </ItemContainer>
  );
};

/**
 * Statistiques mensuelles du dashboard.
 */
const MonthlyStats = () => {
  return <ChartWithData />;
};

export { MonthlyStats };
