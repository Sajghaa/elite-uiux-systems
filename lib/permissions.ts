import type { Grants, Permission, Role, User } from "./types";

export const BASE_PERMISSIONS: Record<Role, Permission[]> = {
  md: [
    "requisition.create", "requisition.verify", "requisition.issue", "requisition.approve",
    "pr.create", "pr.verify", "pr.approve", "po.create", "stock.receive", "stock.adjust",
    "payment.approve", "report.export", "admin.manage",
  ],
  manager: ["requisition.create", "requisition.verify", "pr.create", "pr.verify", "stock.adjust", "report.export"],
  storekeeper: ["requisition.verify", "requisition.issue", "pr.create", "stock.receive", "stock.adjust", "report.export"],
  chef: ["requisition.create"],
  barista: ["requisition.create"],
  waiter: ["requisition.create"],
};

export const ROLE_LABEL: Record<Role, string> = {
  md: "Managing Director", manager: "Manager", storekeeper: "Storekeeper",
  chef: "Chef", barista: "Barista", waiter: "Waiter",
};

/** Delegation is layered on top of base permissions at runtime. */
export function can(user: User, perm: Permission, grants: Grants): boolean {
  if (BASE_PERMISSIONS[user.role].includes(perm)) return true;
  if (user.role === "manager") {
    if (perm === "requisition.approve") return grants.managerCanApproveRequisition;
    if (perm === "payment.approve") return grants.managerCanApprovePayment;
  }
  return false;
}

export function effectivePermissions(user: User, grants: Grants): Permission[] {
  const set = new Set(BASE_PERMISSIONS[user.role]);
  if (user.role === "manager") {
    if (grants.managerCanApproveRequisition) set.add("requisition.approve");
    if (grants.managerCanApprovePayment) set.add("payment.approve");
  }
  return [...set];
}