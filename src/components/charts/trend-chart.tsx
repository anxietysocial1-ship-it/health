"use client";

import { formatDate, formatDateShort } from "@/lib/utils";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface TrendPoint {
  date: string;
  value: number;
}

interface TrendChartProps {
  data: TrendPoint[];
  color?: string; // one chart = one series = one hue; never a dual axis
  unit?: string;
  height?: number;
  /** Round y-domain padding, e.g. [min-5%, max+5%] handled internally */
  decimals?: number;
}

function TrendTooltip({
  point,
  unit,
  decimals,
}: {
  point: TrendPoint;
  unit?: string;
  decimals: number;
}) {
  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-white/95 px-3 py-2 shadow-lg backdrop-blur">
      <p className="text-xs text-[var(--ink-muted)]">{formatDate(point.date)}</p>
      <p className="tnum text-sm font-semibold text-[var(--ink-primary)]">
        {point.value.toFixed(decimals)}
        {unit && <span className="ml-1 font-normal text-[var(--ink-secondary)]">{unit}</span>}
      </p>
    </div>
  );
}

/**
 * Single-series area trend with crosshair tooltip. The latest value is
 * direct-labeled by the caller (StatCard/VitalPanel) so sub-3:1 series colors
 * always have a text relief channel.
 */
export function TrendChart({ data, color = "var(--series-1)", unit, height = 220, decimals = 0 }: TrendChartProps) {
  const gradientId = `trend-${color.replace(/[^a-z0-9]/gi, "")}`;
  const values = data.map((d) => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min || 1) * 0.15;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -14 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.22} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="0" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={formatDateShort}
          tick={{ fill: "var(--ink-muted)", fontSize: 11 }}
          axisLine={{ stroke: "var(--chart-axis)" }}
          tickLine={false}
          minTickGap={48}
        />
        <YAxis
          domain={[Math.floor(min - pad), Math.ceil(max + pad)]}
          tick={{ fill: "var(--ink-muted)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={54}
          tickFormatter={(v: number) => v.toLocaleString("en-IN")}
        />
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const point = payload[0].payload as TrendPoint;
            return <TrendTooltip point={point} unit={unit} decimals={decimals} />;
          }}
          cursor={{ stroke: "var(--chart-axis)", strokeDasharray: "4 4" }}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          fill={`url(#${gradientId})`}
          dot={false}
          activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }}
          isAnimationActive
          animationDuration={700}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
