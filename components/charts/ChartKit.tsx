"use client";
import { useId } from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, CartesianGrid,
} from "recharts";
import { money } from "@/lib/format";

// Use CSS variables so charts adapt to light/dark mode
const C = {
  amber:   "var(--color-amber)",
  green:   "var(--color-green)",
  red:     "var(--color-red)",
  blue:    "var(--color-blue)",
  muted:   "var(--color-muted)",
  line:    "var(--color-line)",
  surface: "var(--color-surface)",
};

function TooltipBox({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-xl">
      <div className="mb-1 text-[10px] uppercase tracking-wider text-muted">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          <span className="flex-1 text-muted">{p.name}</span>
          <span className="num font-medium text-ivory">{money(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

const axisProps = {
  axisLine: false as const,
  tickLine: false as const,
  tick: { fill: "var(--color-muted)", fontSize: 10 },
};

export function TrendArea({
  data, xKey, yKey, label, color = C.amber, height = 200,
}: {
  data: any[]; xKey: string; yKey: string; label: string;
  color?: string; height?: number;
}) {
  const id = useId().replace(/:/g, ""); // Safe ID for SVG gradients
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 10, right: 4, bottom: 0, left: -8 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={C.line} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={xKey} {...axisProps} />
          <YAxis
            {...axisProps}
            tickFormatter={(v) => (v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : `${Math.round(v / 1000)}k`)}
            width={44}
          />
          <Tooltip content={<TooltipBox />} cursor={{ stroke: C.line }} />
          <Area
            type="monotone" dataKey={yKey} name={label}
            stroke={color} strokeWidth={2} fill={`url(#${id})`}
            dot={false} activeDot={{ r: 4, fill: color, stroke: C.surface, strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function IncomeExpenseBars({
  data, xKey, height = 220,
}: {
  data: { label: string; income: number; expense: number }[];
  xKey?: string; height?: number;
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 10, right: 4, bottom: 0, left: -8 }} barGap={4}>
          <CartesianGrid stroke={C.line} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={xKey ?? "label"} {...axisProps} />
          <YAxis
            {...axisProps}
            tickFormatter={(v) => (v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : `${Math.round(v / 1000)}k`)}
            width={44}
          />
          <Tooltip content={<TooltipBox />} cursor={{ fill: "color-mix(in oklab, var(--color-ivory) 5%, transparent)" }} />
          <Bar dataKey="income" name="Income" fill={C.green} radius={[4, 4, 0, 0]} maxBarSize={18} />
          <Bar dataKey="expense" name="Expense" fill={C.red} radius={[4, 4, 0, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryDonut({
  data, height = 200,
}: {
  data: { name: string; value: number; color: string }[];
  height?: number;
}) {
  const total = data.reduce((a, d) => a + d.value, 0);
  return (
    <div className="flex items-center gap-4">
      <div style={{ width: 160, height }}>
        <ResponsiveContainer>
          <PieChart>
            <Tooltip content={<TooltipBox />} />
            <Pie
              data={data} dataKey="value" nameKey="name"
              cx="50%" cy="50%" innerRadius={48} outerRadius={72}
              paddingAngle={2} stroke="none"
            >
              {data.map((d) => <Cell key={d.name} fill={d.color} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex-1 space-y-1.5">
        {data.map((d) => {
          const pct = total > 0 ? Math.round((d.value / total) * 100) : 0;
          return (
            <li key={d.name} className="flex items-center gap-2 text-xs">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: d.color }} />
              <span className="flex-1 truncate capitalize text-muted">{d.name.replace(/_/g, " ")}</span>
              <span className="num text-muted">{pct}%</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export const CHART_COLORS = [C.amber, C.green, C.blue, C.red, "#B794F6", "#F6AD55"];