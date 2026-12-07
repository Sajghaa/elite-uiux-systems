"use client";
import { clsx } from "clsx";
import type { ReactNode } from "react";
import type { RequisitionStatus, PurchaseRequestStatus } from "@/lib/types";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={clsx("card p-5", className)}>{children}</div>;
}

export function Button({
  children, variant = "primary", className, ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" }) {
  return (
    <button
      {...rest}
      className={clsx(
        "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-150",
        "disabled:opacity-40 disabled:cursor-not-allowed",
        variant === "primary" && "bg-amber text-ink hover:brightness-110 active:scale-[0.98]",
        variant === "ghost" && "border border-line text-ivory hover:bg-surface-2",
        variant === "danger" && "border border-red/40 text-red hover:bg-red/10",
        className
      )}
    >
      {children}
    </button>
  );
}

const STATUS_STYLE: Record<string, string> = {
  submitted:        "bg-blue/15 text-blue border-blue/30",
  partially_issued: "bg-amber/15 text-amber border-amber/30",
  escalated:        "bg-amber/15 text-amber border-amber/30",
  awaiting_stock:   "bg-blue/15 text-blue border-blue/30",
  fully_issued:     "bg-green/15 text-green border-green/30",
  rejected:         "bg-red/15 text-red border-red/30",
  pending_verification: "bg-blue/15 text-blue border-blue/30",
  pending_approval: "bg-amber/15 text-amber border-amber/30",
  approved:         "bg-green/15 text-green border-green/30",
  quotations:       "bg-blue/15 text-blue border-blue/30",
  supplier_selected:"bg-blue/15 text-blue border-blue/30",
  po_generated:     "bg-green/15 text-green border-green/30",
  received:         "bg-green/15 text-green border-green/30",
};

export function StatusPill({ status }: { status: RequisitionStatus | PurchaseRequestStatus }) {
  return (
    <span className={clsx(
      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase",
      STATUS_STYLE[status] ?? "bg-surface-2 text-muted border-line"
    )}>
      {status.replace(/_/g, " ")}
    </span>
  );
}

export function Kpi({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) {
  return (
    <Card className="card-hover">
      <div className="text-[11px] uppercase tracking-[0.14em] text-muted">{label}</div>
      <div className="num mt-3 text-4xl leading-none">{value}</div>
      {sub && <div className="mt-2 text-xs text-muted">{sub}</div>}
    </Card>
  );
}

export function StockBar({ onHand, damaged, expired, min }: { onHand: number; damaged: number; expired: number; min: number }) {
  const total = Math.max(onHand, min, 1);
  const pct = (n: number) => `${(n / total) * 100}%`;
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
      <div className="flex h-full">
        <div className="bg-green" style={{ width: pct(Math.max(0, onHand - damaged - expired)) }} />
        <div className="bg-amber" style={{ width: pct(damaged) }} />
        <div className="bg-red" style={{ width: pct(expired) }} />
      </div>
    </div>
  );
}