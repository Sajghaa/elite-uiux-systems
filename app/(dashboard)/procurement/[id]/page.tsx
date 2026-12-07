"use client";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, Check, ShieldCheck, FileText, PackageCheck, Truck } from "lucide-react";
import { useERP, useCurrentUser } from "@/lib/store";
import { can } from "@/lib/permissions";
import { Button, Card, StatusPill } from "@/components/ui/kit";
import { money, num, shortDate } from "@/lib/format";
import { clsx } from "clsx";

export default function PurchaseRequestDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const user = useCurrentUser();
  const s = useERP();

  const pr = s.purchaseRequests.find((p) => p.id === id);
  const po = pr?.purchaseOrderId ? s.purchaseOrders.find((p) => p.id === pr.purchaseOrderId) : null;

  const [receiveLines, setReceiveLines] = useState<Record<string, number>>({});

  const productOf = (pid: string) => s.products.find((p) => p.id === pid)!;

  const quotationTotal = (qId: string) => {
    if (!pr) return 0;
    const q = pr.quotations.find((x) => x.id === qId)!;
    return pr.lines.reduce((sum, l) => {
      const ql = q.lines.find((x) => x.productId === l.productId);
      return sum + (ql?.unitPrice ?? 0) * l.qty;
    }, 0);
  };

  const sortedQuotes = useMemo(() => {
    if (!pr) return [];
    return [...pr.quotations].sort((a, b) => quotationTotal(a.id) - quotationTotal(b.id));
  }, [pr]);

  if (!pr) return <div className="text-muted">Purchase request not found.</div>;

  const canApprove = can(user, "pr.approve", s.grants);
  const canGeneratePO = can(user, "po.create", s.grants);
  const canReceive = can(user, "stock.receive", s.grants);

  const steps = [
    { label: "Escalated", done: true, icon: Truck },
    { label: "Approved", done: pr.status !== "pending_approval" && pr.status !== "pending_verification", icon: ShieldCheck },
    { label: "Supplier", done: !!pr.selectedQuotationId, icon: FileText },
    { label: "PO issued", done: !!pr.purchaseOrderId, icon: FileText },
    { label: "Received", done: pr.status === "received", icon: PackageCheck },
  ];

  const confirmReceipt = () => {
    if (!po) return;
    const lines = po.lines.map((l) => ({
      productId: l.productId,
      qty: receiveLines[l.productId] ?? l.qty,
    }));
    s.receivePurchaseOrder(po.id, lines, user.id);
  };

  return (
    <div className="space-y-6">
      <button onClick={() => router.back()} className="flex items-center gap-1 text-sm text-muted hover:text-ivory">
        <ArrowLeft size={14} /> Back
      </button>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="num text-3xl">{pr.code}</h1>
            <StatusPill status={pr.status} />
          </div>
          <p className="mt-1 text-sm text-muted">{pr.reason}</p>
        </div>
        {pr.requisitionId && (
          <Button variant="ghost" onClick={() => router.push(`/requisitions/${pr.requisitionId}`)}>
            View source requisition
          </Button>
        )}
      </div>

      {/* Stepper */}
      <Card>
        <div className="flex items-center justify-between">
          {steps.map((step, i) => (
            <div key={i} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-2">
                <div
                  className={clsx(
                    "grid h-8 w-8 place-items-center rounded-full border transition-colors",
                    step.done
                      ? "border-green bg-green/15 text-green"
                      : "border-line bg-surface-2 text-muted"
                  )}
                >
                  {step.done ? <Check size={14} /> : <step.icon size={13} />}
                </div>
                <div className={clsx("text-[10px] uppercase tracking-wider", step.done ? "text-ivory" : "text-muted")}>
                  {step.label}
                </div>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={clsx(
                    "mx-2 mt-[-16px] h-px flex-1",
                    steps[i + 1].done ? "bg-green/40" : "bg-line"
                  )}
                />
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Line items */}
      <Card>
        <h2 className="mb-4 text-sm font-medium">Order lines</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted">
              <th className="pb-3 font-medium">Product</th>
              <th className="pb-3 font-medium text-right">Qty</th>
              <th className="pb-3 font-medium text-right">Last cost</th>
            </tr>
          </thead>
          <tbody>
            {pr.lines.map((l, i) => {
              const p = productOf(l.productId);
              return (
                <tr key={i} className="border-b border-line/60 last:border-0">
                  <td className="py-3">
                    <div className="font-medium">{p.name}</div>
                    <div className="text-[11px] text-muted">{p.sku}</div>
                  </td>
                  <td className="py-3 text-right num">{num(l.qty)} {p.unit}</td>
                  <td className="py-3 text-right num text-muted">{money(p.lastUnitCost)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      {/* Action zone */}
      {pr.status === "pending_approval" && canApprove && (
        <Card className="border-amber/40">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium">Awaiting your approval</h2>
              <p className="mt-1 text-xs text-muted">
                This purchase request will proceed to supplier selection once approved.
              </p>
            </div>
            <Button onClick={() => s.approvePurchaseRequest(pr.id, user.id)}>
              <ShieldCheck size={14} /> Approve purchase request
            </Button>
          </div>
        </Card>
      )}

      {(pr.status === "quotations" || pr.status === "supplier_selected" || pr.status === "po_generated" || pr.status === "received") && (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-medium">Supplier quotations</h2>
            <span className="text-[11px] uppercase tracking-wider text-muted">
              {sortedQuotes.length} quotes · sorted by total
            </span>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {sortedQuotes.map((q, idx) => {
              const supplier = s.suppliers.find((x) => x.id === q.supplierId)!;
              const selected = pr.selectedQuotationId === q.id;
              const total = quotationTotal(q.id);
              const isLowest = idx === 0;
              return (
                <div
                  key={q.id}
                  className={clsx(
                    "relative rounded-xl border p-4 transition-all",
                    selected
                      ? "border-amber bg-amber/5"
                      : "border-line bg-surface-2 hover:border-amber/40"
                  )}
                >
                  {isLowest && !selected && (
                    <span className="absolute -top-2 right-3 rounded-full bg-green/20 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-green">
                      Lowest
                    </span>
                  )}
                  {selected && (
                    <span className="absolute -top-2 right-3 rounded-full bg-amber px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-ink">
                      Selected
                    </span>
                  )}
                  <div className="text-sm font-medium">{supplier.name}</div>
                  <div className="mt-3 num text-2xl">{money(total)}</div>
                  <div className="mt-1 text-[11px] text-muted">
                    {q.leadDays}-day delivery · {q.note}
                  </div>

                  <div className="mt-3 space-y-1 border-t border-line pt-3">
                    {q.lines.map((ql) => {
                      const p = productOf(ql.productId);
                      return (
                        <div key={ql.productId} className="flex justify-between text-[11px]">
                          <span className="text-muted">{p.name}</span>
                          <span className="num">{money(ql.unitPrice)}/{p.unit}</span>
                        </div>
                      );
                    })}
                  </div>

                  {pr.status === "quotations" && (
                    <button
                      onClick={() => s.selectQuotation(pr.id, q.id, user.id)}
                      className="mt-4 w-full rounded-lg border border-line bg-surface py-2 text-xs font-medium hover:border-amber hover:text-amber"
                    >
                      Select this supplier
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {pr.status === "supplier_selected" && canGeneratePO && (
            <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
              <p className="text-xs text-muted">
                Quotation accepted. Generate the purchase order to notify the supplier.
              </p>
              <Button onClick={() => s.generatePurchaseOrder(pr.id, user.id)}>
                <FileText size={14} /> Generate purchase order
              </Button>
            </div>
          )}
        </Card>
      )}

      {po && (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium">Purchase order</h2>
              <div className="mt-0.5 text-[11px] text-muted">
                {po.code} · {s.suppliers.find((x) => x.id === po.supplierId)?.name} · {shortDate(po.createdAt)}
              </div>
            </div>
            <span className="num text-lg">{money(
              po.lines.reduce((a, l) => a + l.qty * l.unitPrice, 0)
            )}</span>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted">
                <th className="pb-3 font-medium">Product</th>
                <th className="pb-3 font-medium text-right">Ordered</th>
                <th className="pb-3 font-medium text-right">Unit price</th>
                <th className="pb-3 font-medium text-right">Line total</th>
                {pr.status !== "received" && canReceive && <th className="pb-3 font-medium text-right">Receive</th>}
              </tr>
            </thead>
            <tbody>
              {po.lines.map((l) => {
                const p = productOf(l.productId);
                return (
                  <tr key={l.productId} className="border-b border-line/60 last:border-0">
                    <td className="py-3">{p.name}</td>
                    <td className="py-3 text-right num">{num(l.qty)} {p.unit}</td>
                    <td className="py-3 text-right num text-muted">{money(l.unitPrice)}</td>
                    <td className="py-3 text-right num">{money(l.qty * l.unitPrice)}</td>
                    {pr.status !== "received" && canReceive && (
                      <td className="py-3 text-right">
                        <input
                          type="number"
                          min={0}
                          max={l.qty}
                          value={receiveLines[l.productId] ?? l.qty}
                          onChange={(e) =>
                            setReceiveLines((m) => ({ ...m, [l.productId]: Number(e.target.value) }))
                          }
                          className="num w-20 rounded-md border border-line bg-surface-2 px-2 py-1 text-right text-sm outline-none focus:border-amber/50"
                        />
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>

          {pr.status === "po_generated" && canReceive && (
            <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
              <p className="text-xs text-muted">
                Confirming receipt updates inventory immediately and writes an immutable movement record.
              </p>
              <Button onClick={confirmReceipt}>
                <PackageCheck size={14} /> Confirm receipt
              </Button>
            </div>
          )}

          {pr.status === "received" && pr.requisitionId && (
            <div className="mt-5 flex items-center justify-between rounded-xl border border-green/30 bg-green/5 px-4 py-3">
              <p className="text-xs text-green">
                Stock received. Outstanding requisition quantity is now ready to issue.
              </p>
              <Button variant="ghost" onClick={() => router.push(`/requisitions/${pr.requisitionId}`)}>
                Issue outstanding stock →
              </Button>
            </div>
          )}
        </Card>
      )}

      <Card>
        <h2 className="mb-3 text-sm font-medium">Activity</h2>
        <ul className="space-y-2 text-sm">
          {s.audit
            .filter(
              (a) =>
                a.target === pr.code ||
                (po && a.target === po.code) ||
                (pr.requisitionId &&
                  a.target === s.requisitions.find((r) => r.id === pr.requisitionId)?.code)
            )
            .map((a) => (
              <li key={a.id} className="flex justify-between border-b border-line/60 py-2 last:border-0">
                <span>
                  <span className="text-muted">{s.users.find((u) => u.id === a.userId)?.name}</span>{" "}
                  {a.action.toLowerCase()}{" "}
                  <span className="font-medium text-amber">{a.target}</span>
                </span>
                <span className="text-[11px] text-muted">{shortDate(a.at)}</span>
              </li>
            ))}
        </ul>
      </Card>
    </div>
  );
}