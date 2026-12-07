"use client";
import Link from "next/link";
import { useERP } from "@/lib/store";
import { Card, StatusPill } from "@/components/ui/kit";
import { money, relative } from "@/lib/format";

function prTotal(pr: ReturnType<typeof useERP.getState>["purchaseRequests"][number]) {
  if (pr.quotations.length === 0) return 0;
  const q = pr.quotations.find((x) => x.id === pr.selectedQuotationId) ?? pr.quotations[0];
  return pr.lines.reduce((sum, l) => {
    const ql = q.lines.find((x) => x.productId === l.productId);
    return sum + (ql?.unitPrice ?? 0) * l.qty;
  }, 0);
}

export default function ProcurementList() {
  const { purchaseRequests, suppliers } = useERP();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Procurement</h1>
        <p className="mt-1 text-sm text-muted">Purchase requests and orders</p>
      </div>

      <Card className="p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted">
              <th className="px-5 py-3 font-medium">Code</th>
              <th className="px-5 py-3 font-medium">Supplier</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium text-right">Est. value</th>
              <th className="px-5 py-3 font-medium text-right">Created</th>
            </tr>
          </thead>
          <tbody>
            {purchaseRequests.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-sm text-muted">
                  No purchase requests yet. Escalate a shortage from a requisition.
                </td>
              </tr>
            )}
            {purchaseRequests.map((pr) => {
              const q = pr.quotations.find((x) => x.id === pr.selectedQuotationId);
              const supplier = q ? suppliers.find((s) => s.id === q.supplierId) : null;
              return (
                <tr key={pr.id} className="border-b border-line/60 last:border-0 hover:bg-surface-2/40">
                  <td className="px-5 py-3">
                    <Link href={`/procurement/${pr.id}`} className="font-medium text-amber hover:underline">
                      {pr.code}
                    </Link>
                    <div className="text-[11px] text-muted">{pr.reason}</div>
                  </td>
                  <td className="px-5 py-3 text-muted">
                    {supplier?.name ?? <span className="text-muted/60">Not selected</span>}
                  </td>
                  <td className="px-5 py-3"><StatusPill status={pr.status} /></td>
                  <td className="px-5 py-3 text-right num">{money(prTotal(pr))}</td>
                  <td className="px-5 py-3 text-right text-[11px] text-muted">{relative(pr.createdAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}