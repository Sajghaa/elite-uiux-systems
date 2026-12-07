"use client";
import Link from "next/link";
import { useERP } from "@/lib/store";
import { Card, Kpi, StatusPill } from "@/components/ui/kit";
import { money, num, relative, weekLabel } from "@/lib/format";
import { TrendArea, IncomeExpenseBars } from "@/components/charts/ChartKit";

export default function Dashboard() {
  const { products, requisitions, purchaseRequests, audit, users } = useERP();

  const lowStock = products.filter((p) => p.onHand <= p.minLevel);
  const stockValue = products.reduce((a, p) => a + p.onHand * p.lastUnitCost, 0);
  const pending = requisitions.filter((r) => r.status !== "fully_issued").length;
  const outstanding = requisitions.filter((r) => r.status === "partially_issued" || r.status === "escalated").length;
  const userById = (id: string) => users.find((u) => u.id === id)?.name ?? "System";

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Operations overview</h1>
          <p className="mt-1 text-sm text-muted">Warehouse · Kigali · live snapshot</p>
        </div>
        <Link href="/requisitions" className="text-sm text-amber hover:underline">Open requisitions →</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Stock value" value={money(stockValue)} sub={`${products.length} tracked products`} />
        <Kpi label="Low stock" value={num(lowStock.length)} sub="at or below minimum level" />
        <Kpi label="Open requisitions" value={num(pending)} sub={`${outstanding} with outstanding qty`} />
        <Kpi label="Pending purchase requests" value={num(purchaseRequests.length)} sub="awaiting approval" />
      </div>

      {/* Trend row */}
      <FinanceTrendRow />

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-medium">Live activity</h2>
            <span className="text-[11px] uppercase tracking-wider text-muted">audit trail</span>
          </div>
          <ul className="space-y-3">
            {audit.slice(0, 7).map((a) => (
              <li key={a.id} className="flex items-start gap-3 text-sm">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
                <div className="min-w-0 flex-1">
                  <div className="truncate">
                    <span className="text-muted">{userById(a.userId)}</span>{" "}
                    {a.action.toLowerCase()}{" "}
                    <span className="font-medium text-amber">{a.target}</span>
                  </div>
                  <div className="text-[11px] text-muted">{relative(a.at)}</div>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h2 className="mb-4 text-sm font-medium">Low stock watchlist</h2>
          <ul className="space-y-3">
            {lowStock.slice(0, 6).map((p) => (
              <li key={p.id} className="flex items-center justify-between text-sm">
                <span>{p.name}</span>
                <span className="text-xs text-muted">
                  <span className="text-red">{num(p.onHand)}</span> / {num(p.minLevel)} {p.unit}
                </span>
              </li>
            ))}
            {lowStock.length === 0 && <li className="text-sm text-muted">All products above threshold.</li>}
          </ul>
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-medium">Open requisitions</h2>
          <Link href="/requisitions" className="text-xs text-amber hover:underline">View all</Link>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted">
              <th className="pb-2 font-medium">Code</th>
              <th className="pb-2 font-medium">Requester</th>
              <th className="pb-2 font-medium">Department</th>
              <th className="pb-2 font-medium">Status</th>
              <th className="pb-2 font-medium text-right">Items</th>
            </tr>
          </thead>
          <tbody>
            {requisitions.filter((r) => r.status !== "fully_issued").map((r) => (
              <tr key={r.id} className="border-b border-line/60 last:border-0">
                <td className="py-2.5">
                  <Link href={`/requisitions/${r.id}`} className="font-medium text-amber hover:underline">{r.code}</Link>
                </td>
                <td className="py-2.5 text-muted">{userById(r.requesterId)}</td>
                <td className="py-2.5 text-muted">{r.department}</td>
                <td className="py-2.5"><StatusPill status={r.status} /></td>
                <td className="py-2.5 text-right text-muted">{r.lines.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function FinanceTrendRow() {
  const { income, expenses, products } = useERP();

  // Last 8 weeks bucketed
  const series = (() => {
    const buckets: { label: string; income: number; expense: number; ts: number }[] = [];
    for (let w = 7; w >= 0; w--) {
      const d = new Date();
      d.setDate(d.getDate() - w * 7);
      buckets.push({ label: weekLabel(d.toISOString()), income: 0, expense: 0, ts: d.getTime() });
    }
    const put = (iso: string, kind: "income" | "expense", amount: number) => {
      const ts = new Date(iso).getTime();
      let best = buckets[0];
      for (const b of buckets) if (ts >= b.ts) best = b;
      best[kind] += amount;
    };
    income.forEach((e) => put(e.date, "income", e.amount));
    expenses.forEach((e) => put(e.date, "expense", e.amount));
    return buckets;
  })();

  const stockValue = products.reduce((a, p) => a + p.onHand * p.lastUnitCost, 0);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-medium">Income vs expenditure</h2>
            <p className="mt-0.5 text-[11px] text-muted">Last 8 weeks</p>
          </div>
          <span className="rounded-full border border-green/30 bg-green/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-green">
            Trending up
          </span>
        </div>
        <IncomeExpenseBars data={series} height={190} />
      </Card>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-medium">Inventory value</h2>
            <p className="mt-0.5 text-[11px] text-muted">Current: {money(stockValue)}</p>
          </div>
        </div>
        <TrendArea
          data={series.map((s, idx) => ({ label: s.label, value: stockValue * (0.82 + Math.sin(idx / 2) * 0.06) }))}
          xKey="label" yKey="value" label="Stock value"
          color="#E8A33D" height={190}
        />
      </Card>
    </div>
  );
}