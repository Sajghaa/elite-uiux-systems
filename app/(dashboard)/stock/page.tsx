"use client";

import { useERP } from "@/lib/store";
import { Card, Kpi } from "@/components/ui/kit";
import { money, num } from "@/lib/format";
import { useToast } from "@/components/ui/Toaster";
import { Trash2 } from "lucide-react";

export default function StockPage() {
  const { products } = useERP();
  const { add: addToast } = useToast();

  const lowStock = products.filter((p) => p.onHand - p.damaged - p.expired <= p.minLevel);
  const stockValue = products.reduce((a, p) => a + p.onHand * p.lastUnitCost, 0);

  const handleLogWaste = () => {
    const prod = prompt("Which product ID? (e.g., p_tom, p_milk)");
    if (!prod) return;
    const qty = Number(prompt("How much was wasted?"));
    if (!qty) return;
    const reason = prompt("Reason? (Spoiled, Damaged, Burnt)") || "Spoiled";

    useERP.getState().logWaste(prod, qty, reason);
    addToast({
      type: "success",
      title: "Waste logged",
      desc: `${qty} units of ${prod} deducted from stock.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Stock</h1>
          <button
            onClick={handleLogWaste}
            className="mt-2 rounded-lg bg-red/10 px-3 py-2 text-xs font-medium text-red hover:bg-red/20"
          >
            <Trash2 size={14} className="mr-2 inline" />
            Log Waste
          </button>
          <p className="mt-2 text-sm text-muted">Warehouse inventory · Kigali</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Kpi label="Total products" value={num(products.length)} sub="active SKUs" />
        <Kpi label="Stock value" value={money(stockValue)} sub="on-hand valuation" />
        <Kpi label="Low stock" value={num(lowStock.length)} sub="at or below minimum" />
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-medium">Stock table</h2>
          <span className="text-[11px] uppercase tracking-wider text-muted">{num(products.length)} items</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted">
                <th className="pb-2 font-medium">SKU</th>
                <th className="pb-2 font-medium">Product</th>
                <th className="pb-2 font-medium">Category</th>
                <th className="pb-2 font-medium text-right">On Hand</th>
                <th className="pb-2 font-medium text-right">Min</th>
                <th className="pb-2 font-medium text-right">Unit Cost</th>
                <th className="pb-2 font-medium text-right">Value</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-line/60 last:border-0">
                  <td className="py-2.5 text-muted">{p.sku}</td>
                  <td className="py-2.5 font-medium">{p.name}</td>
                  <td className="py-2.5 text-muted">{p.category}</td>
                  <td className="py-2.5 text-right num">
                    {num(p.onHand)} {p.unit}
                  </td>
                  <td className="py-2.5 text-right text-muted">
                    {num(p.minLevel)} {p.unit}
                  </td>
                  <td className="py-2.5 text-right text-muted">{money(p.lastUnitCost)}</td>
                  <td className="py-2.5 text-right num">{money(p.onHand * p.lastUnitCost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}