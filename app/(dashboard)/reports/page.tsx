"use client";
import { FileSpreadsheet, FileText } from "lucide-react";
import { Card } from "@/components/ui/kit";
import { useERP } from "@/lib/store";
import { money, num } from "@/lib/format";
import { openPrintReport, downloadCSV } from "@/lib/exporters";

const REPORTS = [
  { id: "stock",             name: "Current stock levels",      desc: "Snapshot of all products on hand" },
  { id: "low",               name: "Low-stock products",        desc: "Items at or below minimum threshold" },
  { id: "movements",         name: "Stock movements",           desc: "All receiving, issuing and adjustments" },
  { id: "pr-history",        name: "Purchase request history",  desc: "Full approval trail with suppliers" },
  { id: "issued",            name: "Departmental stock usage",  desc: "Consumption grouped by department" },
  { id: "supplier-balances", name: "Supplier balances",         desc: "Outstanding payable per supplier" },
  { id: "income-expenditure", name: "Income & expenditure",     desc: "Period summary with categories" },
];

export default function ReportsPage() {
  const s = useERP();
  const totalStock = s.products.reduce((a, p) => a + p.onHand * p.lastUnitCost, 0);

  const exportCSVFor = (id: string) => {
    if (id === "stock") {
      downloadCSV(
        s.products.map((p) => ({
          Product: p.name, SKU: p.sku, Category: p.category, Unit: p.unit,
          OnHand: p.onHand, Damaged: p.damaged, Expired: p.expired,
          UnitCost: p.lastUnitCost, Value: p.onHand * p.lastUnitCost,
        })),
        "stock-levels"
      );
    } else if (id === "low") {
      downloadCSV(
        s.products
          .filter((p) => p.onHand - p.damaged - p.expired <= p.minLevel)
          .map((p) => ({ Product: p.name, SKU: p.sku, Available: p.onHand - p.damaged - p.expired, Min: p.minLevel })),
        "low-stock"
      );
    } else if (id === "movements") {
      downloadCSV(
        s.stockMovements.map((m) => ({
          Date: m.at,
          Product: s.products.find((p) => p.id === m.productId)?.name ?? "",
          Type: m.type, Qty: m.qty, Reference: m.refCode,
          User: s.users.find((u) => u.id === m.userId)?.name ?? "",
        })),
        "stock-movements"
      );
    } else {
      openPrintReport(id);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
        <p className="mt-1 text-sm text-muted">
          {num(s.products.length)} products · total inventory value {money(totalStock)}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {REPORTS.map((r) => (
          <Card key={r.id} className="card-hover">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-medium">{r.name}</div>
                <div className="mt-1 text-xs text-muted">{r.desc}</div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => openPrintReport(r.id)}
                  className="rounded-md border border-line p-2 text-muted hover:border-amber/40 hover:text-amber"
                  title="Export PDF"
                >
                  <FileText size={14} />
                </button>
                <button
                  onClick={() => exportCSVFor(r.id)}
                  className="rounded-md border border-line p-2 text-muted hover:border-amber/40 hover:text-amber"
                  title="Export Excel"
                >
                  <FileSpreadsheet size={14} />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}