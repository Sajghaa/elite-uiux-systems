"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { useERP, useCurrentUser } from "@/lib/store";
import { can } from "@/lib/permissions";
import { Button, Card, StatusPill } from "@/components/ui/kit";
import { relative } from "@/lib/format";

export default function RequisitionsList() {
  const router = useRouter();
  const user = useCurrentUser();
  const s = useERP();
  const canCreate = can(user, "requisition.create", s.grants);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Requisitions</h1>
          <p className="mt-1 text-sm text-muted">Internal stock requests across departments</p>
        </div>
        {canCreate && (
          <Button onClick={() => router.push("/requisitions/new")}>
            <Plus size={14} /> New requisition
          </Button>
        )}
      </div>

      <Card className="p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted">
              <th className="px-5 py-3 font-medium">Code</th>
              <th className="px-5 py-3 font-medium">Requester</th>
              <th className="px-5 py-3 font-medium">Department</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium text-right">Lines</th>
              <th className="px-5 py-3 font-medium text-right">Submitted</th>
            </tr>
          </thead>
          <tbody>
            {s.requisitions.map((r) => {
              const reqUser = s.users.find((u) => u.id === r.requesterId);
              return (
                <tr key={r.id} className="border-b border-line/60 last:border-0 hover:bg-surface-2/40">
                  <td className="px-5 py-3">
                    <Link href={`/requisitions/${r.id}`} className="font-medium text-amber hover:underline">
                      {r.code}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-muted">{reqUser?.name}</td>
                  <td className="px-5 py-3 text-muted">{r.department}</td>
                  <td className="px-5 py-3"><StatusPill status={r.status} /></td>
                  <td className="px-5 py-3 text-right text-muted">{r.lines.length}</td>
                  <td className="px-5 py-3 text-right text-[11px] text-muted">{relative(r.createdAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}