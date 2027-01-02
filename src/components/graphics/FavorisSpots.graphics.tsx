"use client";
/* libs */
import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Sector,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
/* components */
import { ItemContainer } from "@/components";
import { YearCompareToggles } from "@/components/graphics/YearCompareToggles";
/* store */
import { useSessionWithDetails } from "@/store";
import {
  YEAR_COMPARE_STYLES,
  buildSpotYearComparison,
} from "@/utils";

// Constantes
const BASE_COLOR = "#ea580c";
const LIGHTEN_STEP = 10; // pourcentage d'éclaircissement par spot

/**
 * Éclaircit une couleur hex d'un certain pourcentage.
 */
const lightenColor = (color: string, percent: number): string => {
  const num = parseInt(color.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = ((num >> 8) & 0x00ff) + amt;
  const B = (num & 0x0000ff) + amt;

  return `#${(
    0x1000000 +
    (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
    (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
    (B < 255 ? (B < 1 ? 0 : B) : 255)
  )
    .toString(16)
    .slice(1)}`;
};

/**
 * Génère une palette de couleurs à partir d'une teinte de base.
 */
const generateColors = (baseColor: string, count: number): string[] => {
  return Array.from({ length: count }, (_, index) =>
    lightenColor(baseColor, index * LIGHTEN_STEP)
  );
};

// Rendu du secteur actif
const renderActiveShape = (props: any) => {
  const {
    cx,
    cy,
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    fill,
    payload,
    value,
    percent,
  } = props;

  return (
    <g>
      <text x={cx} y={cy - 10} dy={8} textAnchor="middle" fill="#fff">
        {payload.name}
      </text>
      <text x={cx} y={cy + 10} dy={8} textAnchor="middle" fill="#fff">
        {`${value} sessions (${(percent * 100).toFixed(1)}%)`}
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 6}
        outerRadius={outerRadius + 10}
        fill={fill}
      />
    </g>
  );
};

const renderPieShape = (props: Parameters<typeof renderActiveShape>[0] & { isActive: boolean }) =>
  props.isActive ? (
    renderActiveShape(props)
  ) : (
    <Sector
      cx={props.cx}
      cy={props.cy}
      innerRadius={props.innerRadius}
      outerRadius={props.outerRadius}
      startAngle={props.startAngle}
      endAngle={props.endAngle}
      fill={props.fill}
    />
  );

/**
 * Lieux les plus fréquentés : camembert de l'année en cours,
 * barres groupées avec contours pointillés pour N-1 et N-2.
 */
const FavorisSpots = () => {
  const { SessionWithDetails } = useSessionWithDetails();
  const [compareN1, setCompareN1] = useState(false);
  const [compareN2, setCompareN2] = useState(false);
  const year = new Date().getFullYear();
  const comparing = compareN1 || compareN2;

  const comparisonData = useMemo(
    () => buildSpotYearComparison(SessionWithDetails),
    [SessionWithDetails]
  );

  // Calcul des données pour le camembert de l'année en cours
  const data = useMemo(() => {
    const sortedData = comparisonData
      .filter((item) => item.current > 0)
      .map((item) => ({
        name: item.name,
        value: item.current,
        color: "",
      }));

    const colors = generateColors(BASE_COLOR, sortedData.length);

    return sortedData.map((item, index) => ({
      ...item,
      color: colors[index],
    }));
  }, [comparisonData]);

  const totalSessions = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <ItemContainer title="Lieux les plus fréquentés">
      <div className="w-full flex justify-end px-2">
        <YearCompareToggles
          year={year}
          n1={compareN1}
          n2={compareN2}
          onN1Change={setCompareN1}
          onN2Change={setCompareN2}
        />
      </div>
      <div className="w-full min-h-[330px] h-fit max-h-[600px] relative flex flex-col  items-center">
        {comparing ? (
          <ResponsiveContainer className="w-full h-full" minHeight={300} minWidth={0}>
            <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="current" name={`${year}`} fill={BASE_COLOR} />
              {compareN1 && (
                <Bar
                  dataKey="n1"
                  name={`${year - 1}`}
                  fill={YEAR_COMPARE_STYLES.n1.colors.sessions}
                  fillOpacity={0.2}
                  stroke={YEAR_COMPARE_STYLES.n1.colors.sessions}
                  strokeDasharray={YEAR_COMPARE_STYLES.n1.dash}
                  strokeWidth={2}
                />
              )}
              {compareN2 && (
                <Bar
                  dataKey="n2"
                  name={`${year - 2}`}
                  fill={YEAR_COMPARE_STYLES.n2.colors.chiffre_affaire}
                  fillOpacity={0.2}
                  stroke={YEAR_COMPARE_STYLES.n2.colors.chiffre_affaire}
                  strokeDasharray={YEAR_COMPARE_STYLES.n2.dash}
                  strokeWidth={2}
                />
              )}
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer className="w-full h-full" minHeight={300} minWidth={0}>
            <PieChart>
              <Pie
                shape={renderPieShape}
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={105}
                outerRadius={125}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        )}
        {!comparing && (
          <div className=" flex flex-wrap justify-center gap-4 p-4">
            {data.map((entry, index) => (
              <div
                key={`legend-${index}`}
                className="flex items-center gap-2 text-sm"
              >
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-gray-200">
                  {entry.name} ({Math.round((entry.value / totalSessions) * 100)}
                  %)
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </ItemContainer>
  );
};

export { FavorisSpots };
