"use client";
import { useMemo, useState } from "react";
import { TrendingUp, TrendingDown, ArrowDownRight, ArrowUpRight, Plus } from "lucide-react";
import { useERP } from "@/lib/store";
import { Card, Button } from "@/components/ui/kit";
import { IncomeExpenseBars, CategoryDonut, TrendArea, CHART_COLORS } from "@/components/charts/ChartKit";
import { money, moneyShort, num, shortDate, weekLabel } from "@/lib/format";
import { clsx } from "clsx";

const PERIODS = [
  { id: 4,  label: "4 weeks" },
  { id: 8,  label: "8 weeks" },
  { id: 12, label: "12 weeks" },
];

export default function FinancePage() {
  const { income, expenses, suppliers } = useERP();
  const [weeks, setWeeks] = useState(12);

  const cutoff = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - weeks * 7);
    return d.getTime();
  }, [weeks]);

  const incF = useMemo(() => income.filter((e) => new Date(e.date).getTime() >= cutoff), [income, cutoff]);
  const expF = useMemo(() => expenses.filter((e) => new Date(e.date).getTime() >= cutoff), [expenses, cutoff]);

  const totalInc = incF.reduce((a, e) => a + e.amount, 0);
  const totalExp = expF.reduce((a, e) => a + e.amount, 0);
  const net = totalInc - totalExp;
  const margin = totalInc > 0 ? (net / totalInc) * 100 : 0;

  // Weekly bucketed series (last N weeks)
  const series = useMemo(() => {
    const buckets = new Map<string, { label: string; income: number; expense: number; ts: number }>();
    for (let w = weeks - 1; w >= 0; w--) {
      const d = new Date();
      d.setDate(d.getDate() - w * 7);
      const key = d.toISOString().slice(0, 10);
      buckets.set(key, { label: weekLabel(d.toISOString()), income: 0, expense: 0, ts: d.getTime() });
    }
    const put = (iso: string, kind: "income" | "expense", amount: number) => {
      const ts = new Date(iso).getTime();
      let best: { label: string; income: number; expense: number; ts: number } | null = null;
      for (const b of buckets.values()) {
        if (ts >= b.ts && (!best || b.ts > best.ts)) best = b;
      }
      if (best) best[kind] += amount;
    };
    incF.forEach((e) => put(e.date, "income", e.amount));
    expF.forEach((e) => put(e.date, "expense", e.amount));
    return [...buckets.values()].sort((a, b) => a.ts - b.ts);
  }, [weeks, incF, expF]);

  // Category breakdown
  const expByCat = useMemo(() => {
    const map = new Map<string, number>();
    expF.forEach((e) => map.set(e.category, (map.get(e.category) ?? 0) + e.amount));
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], i) => ({ name, value, color: CHART_COLORS[i % CHART_COLORS.length] }));
  }, [expF]);

  // Combined recent transactions
  const txns = useMemo(() => {
    const incs = incF.map((e) => ({ kind: "income" as const, ...e }));
    const exps = expF.map((e) => ({ kind: "expense" as const, ...e }));
    return [...incs, ...exps]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);
  }, [incF, expF]);

  const expTrend = series.length >= 2
    ? (series[series.length - 1].expense - series[0].expense) / Math.max(series[0].expense, 1)
    : 0;
  const incTrend = series.length >= 2
    ? (series[series.length - 1].income - series[0].income) / Math.max(series[0].income, 1)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Finance</h1>
          <p className="mt-1 text-sm text-muted">Income, expenditure and cash position</p>
        </div>
        <div className="flex gap-1 rounded-lg border border-line bg-surface p-1">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              onClick={() => setWeeks(p.id)}
              className={clsx(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                weeks === p.id ? "bg-amber text-ink" : "text-muted hover:text-ivory"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* LEFT — charts + transactions */}
        <div className="space-y-6">
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-medium">Income vs expenditure</h2>
                <p className="mt-0.5 text-[11px] text-muted">Weekly aggregate · {weeks}-week window</p>
              </div>
              <div className="flex items-center gap-4 text-[11px]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-green" /> Income
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red" /> Expense
                </span>
              </div>
            </div>
            <IncomeExpenseBars data={series} />
          </Card>

          <div className="grid gap-6 sm:grid-cols-2">
            <Card>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-medium">Net trend</h2>
                <span className={clsx(
                  "flex items-center gap-1 text-[11px] font-medium",
                  net >= 0 ? "text-green" : "text-red"
                )}>
                  {net >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                  {moneyShort(Math.abs(net))}
                </span>
              </div>
              <TrendArea
                data={series.map((s) => ({ label: s.label, net: s.income - s.expense }))}
                xKey="label" yKey="net" label="Net"
                color={net >= 0 ? "#4ECB8F" : "#E5533D"}
              />
            </Card>

            <Card>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-medium">Expense mix</h2>
                <span className="text-[11px] text-muted">{expByCat.length} categories</span>
              </div>
              {expByCat.length > 0 ? (
                <CategoryDonut data={expByCat} />
              ) : (
                <div className="py-8 text-center text-xs text-muted">No expenses in period.</div>
              )}
            </Card>
          </div>

          <Card className="p-0">
            <div className="flex items-center justify-between px-5 pt-5">
              <h2 className="text-sm font-medium">Recent transactions</h2>
              <span className="text-[11px] text-muted">{txns.length} of {incF.length + expF.length}</span>
            </div>
            <table className="mt-3 w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted">
                  <th className="px-5 py-2 font-medium">Date</th>
                  <th className="px-5 py-2 font-medium">Type</th>
                  <th className="px-5 py-2 font-medium">Category</th>
                  <th className="px-5 py-2 font-medium">Note</th>
                  <th className="px-5 py-2 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {txns.map((t) => (
                  <tr key={t.id} className="border-b border-line/60 last:border-0">
                    <td className="px-5 py-2.5 text-[11px] text-muted">{shortDate(t.date).split(",")[0]}</td>
                    <td className="px-5 py-2.5">
                      <span className={clsx(
                        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider",
                        t.kind === "income" ? "bg-green/15 text-green" : "bg-red/15 text-red"
                      )}>
                        {t.kind === "income" ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                        {t.kind}
                      </span>
                    </td>
                    <td className="px-5 py-2.5 capitalize text-muted">{t.category.replace(/_/g, " ")}</td>
                    <td className="px-5 py-2.5 max-w-[220px] truncate text-muted">
                      {t.note}
                      {"supplierId" in t && t.supplierId && (
                        <span className="ml-1 text-[11px] text-muted/60">
                          · {suppliers.find((s) => s.id === t.supplierId)?.name}
                        </span>
                      )}
                    </td>
                    <td className={clsx(
                      "px-5 py-2.5 text-right num",
                      t.kind === "income" ? "text-green" : "text-red"
                    )}>
                      {t.kind === "income" ? "+" : "−"}{money(t.amount).replace("FRw ", "")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>

        {/* RIGHT — finance sidebar */}
        <aside className="space-y-4">
          <Card>
            <div className="text-[11px] uppercase tracking-wider text-muted">Financial position</div>
            <div className="mt-3 space-y-3">
              <div>
                <div className="text-[11px] text-muted">Net position</div>
                <div className={clsx("num mt-1 text-3xl", net >= 0 ? "text-green" : "text-red")}>
                  {money(net)}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-line pt-3">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted">Income</div>
                  <div className="num mt-1 text-lg text-green">{moneyShort(totalInc)}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted">Expense</div>
                  <div className="num mt-1 text-lg text-red">{moneyShort(totalExp)}</div>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line bg-surface-2 px-3 py-2">
                <span className="text-[11px] text-muted">Margin</span>
                <span className={clsx("num text-sm font-medium", margin >= 0 ? "text-green" : "text-red")}>
                  {margin.toFixed(1)}%
                </span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="mb-3 text-[11px] uppercase tracking-wider text-muted">Trends</div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs text-muted">
                  <TrendingUp size={12} className="text-green" /> Income
                </span>
                <span className={clsx(
                  "num text-xs font-medium",
                  incTrend >= 0 ? "text-green" : "text-red"
                )}>
                  {incTrend >= 0 ? "+" : ""}{(incTrend * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs text-muted">
                  <TrendingDown size={12} className="text-red" /> Expense
                </span>
                <span className={clsx(
                  "num text-xs font-medium",
                  expTrend <= 0 ? "text-green" : "text-red"
                )}>
                  {expTrend >= 0 ? "+" : ""}{(expTrend * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="mb-3 text-[11px] uppercase tracking-wider text-muted">Quick actions</div>
            <div className="space-y-2">
              <Button
                className="w-full justify-start"
                onClick={() => {
                  const amount = Number(prompt("Income amount (FRw):") ?? "0");
                  if (!amount) return;
                  const note = prompt("Note:") ?? "Manual entry";
                  useERP.getState().addIncome({
                    date: new Date().toISOString(),
                    category: "other",
                    amount,
                    note,
                    source: "manual",
                  });
                }}
              >
                <Plus size={14} /> Record income
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start"
                onClick={() => {
                  const amount = Number(prompt("Expense amount (FRw):") ?? "0");
                  if (!amount) return;
                  const note = prompt("Note:") ?? "Manual entry";
                  useERP.getState().addExpense({
                    date: new Date().toISOString(),
                    category: "other",
                    amount,
                    note,
                    paymentMethod: "cash",
                  });
                }}
              >
                <Plus size={14} /> Record expense
              </Button>
            </div>
          </Card>

          <Card>
            <div className="mb-2 text-[11px] uppercase tracking-wider text-muted">Top expense categories</div>
            <ul className="space-y-2">
              {expByCat.slice(0, 4).map((c) => (
                <li key={c.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 capitalize">
                    <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                    {c.name.replace(/_/g, " ")}
                  </span>
                  <span className="num text-muted">{moneyShort(c.value)}</span>
                </li>
              ))}
              {expByCat.length === 0 && <li className="text-xs text-muted">No expenses in period.</li>}
            </ul>
          </Card>
        </aside>
      </div>
    </div>
  );
}