"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X, Send } from "lucide-react";
import { useERP, useCurrentUser } from "@/lib/store";
import { Button } from "@/components/ui/kit";

type Line = { productId: string; requestedQty: number };
const EMPTY: Line = { productId: "", requestedQty: 1 };

export default function NewRequisition() {
  const router = useRouter();
  const user = useCurrentUser();
  const s = useERP();
  const [lines, setLines] = useState<Line[]>([{ ...EMPTY }]);
  const [note, setNote] = useState("");

  const update = (i: number, patch: Partial<Line>) =>
    setLines((arr) => arr.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  const add = () => setLines((arr) => [...arr, { ...EMPTY }]);
  const remove = (i: number) =>
    setLines((arr) => (arr.length === 1 ? arr : arr.filter((_, idx) => idx !== i)));

  const valid =
    lines.length > 0 &&
    lines.every((l) => l.productId && l.requestedQty > 0) &&
    new Set(lines.map((l) => l.productId)).size === lines.length;

  const submit = () => {
    if (!valid) return;
    const id = s.createRequisition({
      requesterId: user.id,
      department: user.department,
      note,
      lines: lines.map((l) => ({ productId: l.productId, requestedQty: l.requestedQty })),
    });
    router.push(`/requisitions/${id}`);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">New stock requisition</h1>
          <p className="mt-1 max-w-md text-sm text-muted">
            Requests flow to the Storekeeper first. If stock is short, the outstanding quantity is
            escalated for approval automatically.
          </p>
          <div className="mt-8 space-y-3">
            {lines.map((line, i) => {
              const prod = s.products.find((p) => p.id === line.productId);
              const avail = prod ? Math.max(0, prod.onHand - prod.damaged - prod.expired) : 0;
              const short = prod && line.requestedQty > avail;
              return (
                <div key={i} className="card p-4">
                  <div className="flex items-center gap-3">
                    <select
                      value={line.productId}
                      onChange={(e) => update(i, { productId: e.target.value })}
                      className="flex-1 rounded-md border border-line bg-surface-2 px-3 py-2 text-sm outline-none focus:border-amber/50"
                    >
                      <option value="">Select a product…</option>
                      {s.products
                        .filter(
                          (p) =>
                            p.id === line.productId ||
                            !lines.some((l) => l.productId === p.id)
                        )
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} — {p.sku}
                          </option>
                        ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={line.requestedQty}
                      onChange={(e) => update(i, { requestedQty: Number(e.target.value) })}
                      className="num w-24 rounded-md border border-line bg-surface-2 px-3 py-2 text-right text-sm outline-none focus:border-amber/50"
                    />
                    <span className="w-8 text-xs text-muted">{prod?.unit ?? ""}</span>
                    <button
                      onClick={() => remove(i)}
                      className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-red"
                      disabled={lines.length === 1}
                    >
                      <X size={14} />
                    </button>
                  </div>
                  {prod && (
                    <div className="mt-2 pl-1 text-[11px] text-muted">
                      <span className={short ? "text-amber" : "text-green"}>
                        {avail} {prod.unit} available
                      </span>
                      {short && " · shortage will be escalated"}
                    </div>
                  )}
                </div>
              );
            })}
            <button
              onClick={add}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line py-3 text-sm text-muted hover:border-amber/40 hover:text-amber"
            >
              <Plus size={14} /> Add another product
            </button>
          </div>
          <div className="mt-6">
            <label className="text-[11px] uppercase tracking-wider text-muted">Note (optional)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Why is this needed?"
              className="mt-1 w-full rounded-lg border border-line bg-surface-2 px-3 py-2 text-sm outline-none focus:border-amber/50"
              rows={2}
            />
          </div>
          <div className="mt-6 flex justify-end">
            <Button onClick={submit} disabled={!valid}>
              <Send size={14} /> Submit requisition
            </Button>
          </div>
        </div>

        {/* Phone preview — proves you thought about the floor */}
        <div className="mx-auto hidden w-[320px] lg:block">
          <div className="relative rounded-[40px] border-[8px] border-zinc-900 bg-black p-1 shadow-2xl">
            <div className="absolute left-1/2 top-2 h-5 w-20 -translate-x-1/2 rounded-full bg-zinc-900 z-10" />
            <div className="h-[600px] overflow-hidden rounded-[32px] bg-ink">
              <div className="flex items-center justify-between px-5 pt-8 text-[10px] text-muted">
                <span>9:41</span>
                <span>●●●</span>
              </div>
              <div className="px-5 pt-4">
                <div className="text-[11px] uppercase tracking-wider text-muted">{user.department}</div>
                <div className="mt-1 text-xl font-semibold">New request</div>
                <div className="mt-6 space-y-3">
                  {lines.filter((l) => l.productId).length === 0 && (
                    <div className="rounded-xl border border-line bg-surface p-4 text-xs text-muted">
                      Pick products on the left — they'll appear here on your phone.
                    </div>
                  )}
                  {lines
                    .filter((l) => l.productId)
                    .map((line, i) => {
                      const p = s.products.find((x) => x.id === line.productId)!;
                      return (
                        <div key={i} className="rounded-xl border border-line bg-surface p-3">
                          <div className="text-[11px] text-muted">{p.sku}</div>
                          <div className="mt-1 flex items-center justify-between">
                            <span className="text-sm">{p.name}</span>
                            <span className="num text-sm text-amber">
                              {line.requestedQty} {p.unit}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 px-5 pb-6">
                <button
                  disabled={!valid}
                  className="w-full rounded-xl bg-amber py-3 text-sm font-semibold text-ink disabled:opacity-40"
                >
                  Submit request
                </button>
              </div>
            </div>
          </div>
          <p className="mt-3 text-center text-[11px] text-muted">
            Mobile-first for Baristas, Chefs &amp; Waiters
          </p>
        </div>
      </div>
    </div>
  );
}