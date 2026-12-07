"use client";
import { useState } from "react";
import { useERP } from "@/lib/store";
import { Card, StockBar } from "@/components/ui/kit";
import { money, num, shortDate } from "@/lib/format";
import { clsx } from "clsx";

export default function StockPage() {
  const { products, stockMovements, users } = useERP();
  const [sel, setSel] = useState<string | null>("p_rice");
  const selectedProduct = products.find((p) => p.id === sel);
  const movements = stockMovements.filter((m) => m.productId === sel);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Stock</h1>
        <p className="mt-1 text-sm text-muted">Live inventory · Kigali warehouse</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted">
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 font-medium text-right">On hand</th>
                <th className="px-5 py-3 font-medium text-right">Min</th>
                <th className="px-5 py-3 font-medium text-right">Value</th>
                <th className="px-5 py-3 font-medium">Level</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const avail = Math.max(0, p.onHand - p.damaged - p.expired);
                const low = avail <= p.minLevel;
                return (
                  <tr
                    key={p.id}
                    onClick={() => setSel(p.id)}
                    className={clsx(
                      "cursor-pointer border-b border-line/60 last:border-0 transition-colors",
                      sel === p.id ? "bg-surface-2" : "hover:bg-surface-2/40"
                    )}
                  >
                    <td className="px-5 py-3">
                      <div className="font-medium">{p.name}</div>
                      <div className="text-[11px] text-muted">{p.sku} · {p.unit}</div>
                    </td>
                    <td className={clsx("px-5 py-3 text-right num", low && "text-amber")}>{num(p.onHand)}</td>
                    <td className="px-5 py-3 text-right num text-muted">{num(p.minLevel)}</td>
                    <td className="px-5 py-3 text-right num text-muted">{money(p.onHand * p.lastUnitCost)}</td>
                    <td className="px-5 py-3"><StockBar {...p} min={p.minLevel} onHand={p.onHand} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>

        {selectedProduct && (
          <Card>
            <div className="text-[11px] uppercase tracking-wider text-muted">{selectedProduct.sku}</div>
            <div className="mt-1 text-lg font-medium">{selectedProduct.name}</div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
              <div><div className="text-muted">Available</div><div className="num mt-1 text-xl text-green">{num(selectedProduct.onHand - selectedProduct.damaged - selectedProduct.expired)}</div></div>
              <div><div className="text-muted">Damaged</div><div className="num mt-1 text-xl text-amber">{num(selectedProduct.damaged)}</div></div>
              <div><div className="text-muted">Expired</div><div className="num mt-1 text-xl text-red">{num(selectedProduct.expired)}</div></div>
            </div>
            <div className="mt-6 border-t border-line pt-4">
              <div className="mb-2 text-[11px] uppercase tracking-wider text-muted">Movement history</div>
              {movements.length === 0 && <div className="text-xs text-muted">No movements recorded yet.</div>}
              <ul className="space-y-2">
                {movements.map((m) => (
                  <li key={m.id} className="flex justify-between text-xs">
                    <span>
                      <span className={m.qty > 0 ? "text-green" : "text-amber"}>
                        {m.qty > 0 ? "+" : ""}{num(m.qty)}
                      </span>{" "}
                      <span className="text-muted">{m.type} · {m.refCode}</span>
                    </span>
                    <span className="text-[10px] text-muted">
                      {users.find((u) => u.id === m.userId)?.initials} · {shortDate(m.at).split(",")[0]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}