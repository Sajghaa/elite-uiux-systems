"use client";
import { useERP } from "@/lib/store";
import { Card } from "@/components/ui/kit";
import { BASE_PERMISSIONS, ROLE_LABEL, effectivePermissions } from "@/lib/permissions";
import { relative } from "@/lib/format";
import { Check, X } from "lucide-react";

const ALL_PERMS = [
  "requisition.create", "requisition.verify", "requisition.issue", "requisition.approve",
  "pr.create", "pr.verify", "pr.approve", "po.create",
  "stock.receive", "stock.adjust",
  "payment.approve", "report.export", "admin.manage",
] as const;

export default function AdminPage() {
  const { users, grants, audit } = useERP();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Administration</h1>
        <p className="mt-1 text-sm text-muted">Permissions matrix and audit log</p>
      </div>

      <Card className="p-0 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-line text-left text-[10px] uppercase tracking-wider text-muted">
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Role</th>
              {ALL_PERMS.map((p) => (
                <th key={p} className="px-1 py-3 text-center font-medium">
                  {p.split(".")[1]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const perms = effectivePermissions(u, grants);
              return (
                <tr key={u.id} className="border-b border-line/60 last:border-0">
                  <td className="px-4 py-3 whitespace-nowrap">{u.name}</td>
                  <td className="px-4 py-3 text-muted whitespace-nowrap">{ROLE_LABEL[u.role]}</td>
                  {ALL_PERMS.map((p) => (
                    <td key={p} className="px-1 py-3 text-center">
                      {perms.includes(p) ? (
                        <Check size={12} className="mx-auto text-green" />
                      ) : (
                        <X size={12} className="mx-auto text-muted/30" />
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      <Card>
        <h2 className="mb-3 text-sm font-medium">Audit log</h2>
        <ul className="space-y-1.5">
          {audit.slice(0, 30).map((a) => (
            <li key={a.id} className="flex items-center justify-between border-b border-line/60 py-2 text-sm last:border-0">
              <span>
                <span className="text-muted">{users.find((u) => u.id === a.userId)?.name}</span>{" "}
                {a.action.toLowerCase()}{" "}
                <span className="font-medium text-amber">{a.target}</span>
              </span>
              <span className="text-[11px] text-muted">{relative(a.at)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}