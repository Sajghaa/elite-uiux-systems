"use client";
import { useState } from "react";
import { ChevronDown, ShieldCheck, RotateCcw } from "lucide-react";
import { useERP } from "@/lib/store";
import { ROLE_LABEL, effectivePermissions } from "@/lib/permissions";
import { clsx } from "clsx";

export function RoleSwitcher() {
  const [open, setOpen] = useState(false);
  const { actingRole, setRole, grants, setGrant, reset, users } = useERP();
  const user = users.find((u) => u.role === actingRole)!;
  const perms = effectivePermissions(user, grants);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2 text-sm hover:bg-surface-2"
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-amber/15 text-[11px] font-semibold text-amber">
          {user.initials}
        </span>
        <span className="text-left leading-tight">
          <span className="block font-medium">{user.name}</span>
          <span className="block text-[11px] text-muted">{ROLE_LABEL[user.role]}</span>
        </span>
        <ChevronDown size={14} className={clsx("text-muted transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-xl border border-line bg-surface p-2 shadow-2xl">
          <div className="px-2 pb-1 pt-1 text-[10px] uppercase tracking-[0.16em] text-muted">
            View as
          </div>
          {(["md", "manager", "storekeeper", "chef", "barista", "waiter"] as const).map((r) => {
            const u = users.find((x) => x.role === r)!;
            return (
              <button
                key={r}
                onClick={() => { setRole(r); setOpen(false); }}
                className={clsx(
                  "flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm hover:bg-surface-2",
                  actingRole === r && "bg-surface-2"
                )}
              >
                <span className="grid h-6 w-6 place-items-center rounded-full bg-surface-2 text-[10px] text-muted">
                  {u.initials}
                </span>
                <span className="flex-1">{u.name}</span>
                <span className="text-[11px] text-muted">{ROLE_LABEL[r]}</span>
              </button>
            );
          })}

          <div className="my-2 h-px bg-line" />

          <div className="px-2 pb-1 text-[10px] uppercase tracking-[0.16em] text-muted">
            MD delegation controls
          </div>
          {actingRole === "md" ? (
            <>
              <label className="flex items-center justify-between rounded-lg px-2 py-2 text-sm hover:bg-surface-2">
                <span className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-amber" />
                  Managers may approve requisitions
                </span>
                <input
                  type="checkbox"
                  checked={grants.managerCanApproveRequisition}
                  onChange={(e) => setGrant("managerCanApproveRequisition", e.target.checked)}
                  className="h-4 w-8 appearance-none rounded-full bg-surface-2 transition-colors checked:bg-amber relative
                             before:absolute before:top-0.5 before:left-0.5 before:h-3 before:w-3 before:rounded-full
                             before:bg-ivory before:transition-transform checked:before:translate-x-4"
                />
              </label>
              <label className="flex items-center justify-between rounded-lg px-2 py-2 text-sm hover:bg-surface-2">
                <span className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-amber" />
                  Managers may approve payments
                </span>
                <input
                  type="checkbox"
                  checked={grants.managerCanApprovePayment}
                  onChange={(e) => setGrant("managerCanApprovePayment", e.target.checked)}
                  className="h-4 w-8 appearance-none rounded-full bg-surface-2 transition-colors checked:bg-amber relative
                             before:absolute before:top-0.5 before:left-0.5 before:h-3 before:w-3 before:rounded-full
                             before:bg-ivory before:transition-transform checked:before:translate-x-4"
                />
              </label>
            </>
          ) : (
            <div className="px-2 py-1.5 text-xs text-muted">
              Switch to MD to change delegation.
            </div>
          )}

          <div className="my-2 h-px bg-line" />

          <div className="px-2 pb-1 text-[10px] uppercase tracking-[0.16em] text-muted">
            Effective permissions · {perms.length}
          </div>
          <div className="max-h-24 overflow-auto scrollbar-thin px-2 pb-1">
            <div className="flex flex-wrap gap-1">
              {perms.map((p) => (
                <span key={p} className="rounded border border-line bg-surface-2 px-1.5 py-0.5 text-[10px] text-muted">
                  {p}
                </span>
              ))}
            </div>
          </div>

          <div className="my-2 h-px bg-line" />
          <button
            onClick={reset}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs text-red hover:bg-red/10"
          >
            <RotateCcw size={12} /> Reset demo
          </button>
        </div>
      )}
    </div>
  );
}