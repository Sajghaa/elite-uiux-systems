"use client";
import { useERP } from "@/lib/store";
import { Card } from "@/components/ui/kit";
import { money } from "@/lib/format";

export default function SuppliersPage() {
  const { suppliers, purchaseOrders } = useERP();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Suppliers</h1>
        <p className="mt-1 text-sm text-muted">Approved supplier directory</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {suppliers.map((s) => {
          const orders = purchaseOrders.filter((po) => po.supplierId === s.id);
          const spend = orders.reduce(
            (a, po) => a + po.lines.reduce((b, l) => b + l.qty * l.unitPrice, 0),
            0
          );
          return (
            <Card key={s.id} className="card-hover">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-medium">{s.name}</div>
                  <div className="mt-1 text-[11px] text-muted">TIN {s.tin}</div>
                  <div className="text-[11px] text-muted">{s.phone}</div>
                </div>
                <span className="rounded-full border border-green/30 bg-green/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-green">
                  {s.active ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted">Orders</div>
                  <div className="num mt-1 text-lg">{orders.length}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted">Spend</div>
                  <div className="num mt-1 text-lg">{money(spend)}</div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}