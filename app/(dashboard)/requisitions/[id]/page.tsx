"use client";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import clsx from "clsx";
import { ArrowLeft, PackageCheck, ShieldAlert } from "lucide-react";
import { useERP, useCurrentUser } from "@/lib/store";
import { can } from "@/lib/permissions";
import { Button, Card, StatusPill, StockBar } from "@/components/ui/kit";
import { useToast } from "@/components/ui/Toaster";
import { num, shortDate } from "@/lib/format";

export default function RequisitionDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const user = useCurrentUser();
  const s = useERP();
  const { add: addToast } = useToast();

  const req = s.requisitions.find((r) => r.id === id);
  const [alloc, setAlloc] = useState<Record<string, number>>({});

  const canIssue = can(user, "requisition.issue", s.grants);
  const canApprove = can(user, "requisition.approve", s.grants);

  const productOf = (pid: string) => s.products.find((p) => p.id === pid)!;
  const available = (pid: string) => {
    const p = productOf(pid);
    return Math.max(0, p.onHand - p.damaged - p.expired);
  };

  const totals = useMemo(() => {
    if (!req) return { requested: 0, issued: 0, outstanding: 0 };
    const requested = req.lines.reduce((a, l) => a + l.requestedQty, 0);
    const issued = req.lines.reduce((a, l) => a + l.issuedQty, 0);
    return { requested, issued, outstanding: requested - issued };
  }, [req]);

  if (!req) return <div className="text-muted">Requisition not found.</div>;

  const submitIssuance = () => {
    const allocations = req.lines.map((l) => ({
      lineId: l.id,
      qty: alloc[l.id] ?? Math.min(l.requestedQty - l.issuedQty, available(l.productId)),
    }));
    s.confirmIssuance(req.id, allocations);
    addToast({
      type: "success",
      title: "Stock Issued",
      desc: `Updated inventory for ${req.code}`,
    });
    setAlloc({});
  };

  return (
    <div className="space-y-6">
      <button onClick={() => router.back()} className="flex items-center gap-1 text-sm text-muted hover:text-ivory">
        <ArrowLeft size={14} /> Back
      </button>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="num text-3xl">{req.code}</h1>
            <StatusPill status={req.status} />
          </div>
          <p className="mt-1 text-sm text-muted">
            {s.users.find((u) => u.id === req.requesterId)?.name} · {req.department} · {shortDate(req.createdAt)}
          </p>
          {req.note && <p className="mt-1 text-xs text-muted">{req.note}</p>}
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          {req.purchaseRequestId && (
            <Button
              variant="ghost"
              className="w-full sm:w-auto"
              onClick={() => router.push(`/procurement/${req.purchaseRequestId}`)}
            >
              View purchase request
            </Button>
          )}
          {req.status === "partially_issued" && canApprove && !req.purchaseRequestId && (
            <Button
              className="w-full sm:w-auto"
              onClick={() => s.escalateToPurchaseRequest(req.id, user.id)}
            >
              Escalate shortage → PR
            </Button>
          )}
        </div>
      </div>

      {/* Outstanding banner — the payoff moment */}
      {req.status === "partially_issued" && (
        <div className="flex items-center gap-3 rounded-xl border border-amber/30 bg-amber/10 px-4 py-3 text-sm text-amber">
          <ShieldAlert size={16} />
          <span>
            {num(totals.outstanding)} unit(s) outstanding. Escalate to Manager for verification.
          </span>
        </div>
      )}
      {req.status === "awaiting_stock" && (
        <div className="flex items-center gap-3 rounded-xl border border-green/30 bg-green/10 px-4 py-3 text-sm text-green">
          <PackageCheck size={16} />
          <span>Purchased stock received. {num(totals.outstanding)} unit(s) now available to issue.</span>
        </div>
      )}

      <Card>
        {/* Desktop table */}
        <div className="hidden md:block">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted">
                <th className="pb-3 font-medium">Product</th>
                <th className="pb-3 font-medium text-right">Requested</th>
                <th className="pb-3 font-medium text-right">Issued</th>
                <th className="pb-3 font-medium text-right">Outstanding</th>
                <th className="pb-3 font-medium">Availability</th>
                {canIssue && req.status !== "fully_issued" && <th className="pb-3 font-medium text-right">Issue now</th>}
              </tr>
            </thead>
            <tbody>
              {req.lines.map((l) => {
                const p = productOf(l.productId);
                const outstanding = l.requestedQty - l.issuedQty;
                const avail = available(p.id);
                const suggested = Math.min(outstanding, avail);
                return (
                  <tr key={l.id} className="border-b border-line/60 last:border-0">
                    <td className="py-4">
                      <div className="font-medium">{p.name}</div>
                      <div className="text-[11px] text-muted">{p.sku} · {p.unit}</div>
                    </td>
                    <td className="py-4 text-right num">{num(l.requestedQty)}</td>
                    <td className="py-4 text-right num text-green">{num(l.issuedQty)}</td>
                    <td className="py-4 text-right num">
                      <span className={outstanding > 0 ? "text-amber" : "text-muted"}>{num(outstanding)}</span>
                    </td>
                    <td className="w-48 py-4">
                      <StockBar onHand={p.onHand} damaged={p.damaged} expired={p.expired} min={p.minLevel} />
                      <div className="mt-1 text-[11px] text-muted">
                        <span className={avail >= outstanding ? "text-green" : "text-red"}>{num(avail)}</span> available
                      </div>
                    </td>
                    {canIssue && req.status !== "fully_issued" && (
                      <td className="py-4 text-right">
                        <input
                          type="number"
                          min={0}
                          max={suggested}
                          value={alloc[l.id] ?? suggested}
                          onChange={(e) => setAlloc((a) => ({ ...a, [l.id]: Number(e.target.value) }))}
                          className="w-20 rounded-md border border-line bg-surface-2 px-2 py-1 text-right text-sm num outline-none focus:border-amber/50"
                        />
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="space-y-3 md:hidden">
          {req.lines.map((l) => {
            const p = productOf(l.productId);
            const outstanding = l.requestedQty - l.issuedQty;
            const avail = available(p.id);
            const suggested = Math.min(outstanding, avail);
            return (
              <div key={l.id} className="rounded-xl border border-line bg-surface-2 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-medium">{p.name}</div>
                    <div className="text-[11px] text-muted">{p.sku} · {p.unit}</div>
                  </div>
                  <StockBar onHand={p.onHand} damaged={p.damaged} expired={p.expired} min={p.minLevel} />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-muted">Req</div>
                    <div className="num mt-0.5 text-lg">{num(l.requestedQty)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-muted">Issued</div>
                    <div className="num mt-0.5 text-lg text-green">{num(l.issuedQty)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-muted">Out</div>
                    <div className={clsx("num mt-0.5 text-lg", outstanding > 0 ? "text-amber" : "text-muted")}>
                      {num(outstanding)}
                    </div>
                  </div>
                </div>
                <div className="mt-2 text-[11px] text-muted">
                  <span className={avail >= outstanding ? "text-green" : "text-red"}>{num(avail)}</span> available
                </div>
                {canIssue && req.status !== "fully_issued" && (
                  <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                    <label className="text-[11px] text-muted">Issue</label>
                    <input
                      type="number"
                      min={0}
                      max={suggested}
                      value={alloc[l.id] ?? suggested}
                      onChange={(e) => setAlloc((a) => ({ ...a, [l.id]: Number(e.target.value) }))}
                      className="num w-20 rounded-md border border-line bg-surface px-2 py-1 text-right text-sm outline-none focus:border-amber/50"
                    />
                    <span className="text-[11px] text-muted">{p.unit}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {canIssue && req.status !== "fully_issued" && (
          <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted">
              Issuing reduces stock immediately and writes an immutable movement record.
            </p>
            <Button onClick={submitIssuance} className="w-full sm:w-auto">
              <PackageCheck size={14} /> Confirm issuance
            </Button>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 text-sm font-medium">Activity</h2>
        <ul className="space-y-2 text-sm">
          {s.audit
            .filter((a) => a.target === req.code || a.target === req.purchaseRequestId)
            .map((a) => (
              <li key={a.id} className="flex justify-between border-b border-line/60 py-2 last:border-0">
                <span>
                  <span className="text-muted">{s.users.find((u) => u.id === a.userId)?.name}</span>{" "}
                  {a.action.toLowerCase()}
                </span>
                <span className="text-[11px] text-muted">{shortDate(a.at)}</span>
              </li>
            ))}
        </ul>
      </Card>
    </div>
  );
}