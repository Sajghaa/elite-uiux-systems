"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AuditEntry, ExpenseEntry, Grants, IncomeEntry, Product,
  PurchaseOrder, PurchaseRequest, Requisition, RequisitionStatus,
  Role, StockMovement, Supplier, User,
} from "./types";
import * as seed from "./seed";
import { uid } from "./format";

type NewRequisitionInput = {
  requesterId: string; department: string; note: string;
  lines: { productId: string; requestedQty: number }[];
};

type State = {
  actingRole: Role;
  users: User[]; grants: Grants; products: Product[]; suppliers: Supplier[];
  requisitions: Requisition[]; purchaseRequests: PurchaseRequest[];
  purchaseOrders: PurchaseOrder[]; stockMovements: StockMovement[]; audit: AuditEntry[];
  income: IncomeEntry[];
  expenses: ExpenseEntry[];
  theme: "dark" | "light";
  setTheme: (theme: "dark" | "light") => void;
  logWaste: (productId: string, qty: number, reason: string) => void;

  setRole: (r: Role) => void;
  setGrant: <K extends keyof Grants>(k: K, v: Grants[K]) => void;

  createRequisition: (data: NewRequisitionInput) => string;
  confirmIssuance: (reqId: string, allocations: { lineId: string; qty: number }[]) => void;
  escalateToPurchaseRequest: (reqId: string, userId: string) => string;
  approvePurchaseRequest: (prId: string, userId: string) => void;
  selectQuotation: (prId: string, qId: string, userId: string) => void;
  generatePurchaseOrder: (prId: string, userId: string) => void;
  receivePurchaseOrder: (poId: string, lines: { productId: string; qty: number }[], userId: string) => void;

  addIncome: (entry: Omit<IncomeEntry, "id" | "recordedBy">) => void;
  addExpense: (entry: Omit<ExpenseEntry, "id" | "recordedBy">) => void;

  entered: boolean;
  enterAs: (role: Role) => void;

  reset: () => void;
};

const available = (p: Product) => Math.max(0, p.onHand - p.damaged - p.expired);

const recomputeStatus = (lines: Requisition["lines"]): RequisitionStatus => {
  const req = lines.reduce((a, l) => a + l.requestedQty, 0);
  const iss = lines.reduce((a, l) => a + l.issuedQty, 0);
  if (iss === 0) return "submitted";
  if (iss < req) return "partially_issued";
  return "fully_issued";
};

const PRICE_MULTIPLIER = [1.0, 0.94, 1.08];
const LEAD_DAYS = [2, 4, 1];
const QUOTE_NOTES = ["Standard delivery", "Bulk discount", "Express"];

export const useERP = create<State>()(
  persist(
    (set, get) => ({
      actingRole: "md",
      users: seed.USERS, grants: seed.GRANTS, products: seed.PRODUCTS,
      suppliers: seed.SUPPLIERS, requisitions: seed.REQUISITIONS,
      purchaseRequests: seed.PURCHASE_REQUESTS, purchaseOrders: seed.PURCHASE_ORDERS,
      stockMovements: seed.STOCK_MOVEMENTS, audit: seed.AUDIT,
      income: seed.INCOME,
      expenses: seed.EXPENSES,
      theme: "dark",
      setTheme: (theme) => set({ theme }),

      logWaste: (productId, qty, reason) =>
        set((s) => {
          const actor = s.users.find((u) => u.role === s.actingRole)!;
          const products = s.products.map((p) =>
            p.id === productId ? { ...p, onHand: Math.max(0, p.onHand - qty) } : p
          );
          const product = s.products.find((p) => p.id === productId)!;

          const movement: StockMovement = {
            id: uid("m"), productId, qty: -qty, type: "damage",
            refType: "adjustment", refCode: `WASTE-${Date.now().toString().slice(-4)}`,
            userId: actor.id, at: new Date().toISOString(),
          };

          return {
            products,
            stockMovements: [movement, ...s.stockMovements],
            audit: [{
              id: uid("a"), userId: actor.id,
              action: `Logged waste (${reason})`,
              target: `${qty} ${product.unit} of ${product.name}`,
              at: new Date().toISOString(),
            }, ...s.audit],
          };
        }),

      entered: false,
      enterAs: (role) => set({ actingRole: role, entered: true }),

      setRole: (actingRole) => set({ actingRole }),
      setGrant: (k, v) => set((s) => ({ grants: { ...s.grants, [k]: v } })),

      createRequisition: (data) => {
        const s = get();
        const nums = s.requisitions
          .map((r) => parseInt(r.code.split("-")[1], 10))
          .filter((n) => !isNaN(n));
        const nextNum = (nums.length ? Math.max(...nums) : 1000) + 1;
        const code = `REQ-${nextNum}`;
        const newReq: Requisition = {
          id: uid("r"), code,
          requesterId: data.requesterId, department: data.department,
          note: data.note, createdAt: new Date().toISOString(),
          status: "submitted",
          lines: data.lines.map((l, i) => ({
            id: `l${Date.now()}_${i}`, productId: l.productId,
            requestedQty: l.requestedQty, issuedQty: 0,
          })),
        };
        set({
          requisitions: [newReq, ...s.requisitions],
          audit: [{
            id: uid("a"), userId: data.requesterId,
            action: "Submitted requisition", target: code,
            at: new Date().toISOString(),
          }, ...s.audit],
        });
        return newReq.id;
      },

      confirmIssuance: (reqId, allocations) =>
        set((s) => {
          const req = s.requisitions.find((r) => r.id === reqId);
          if (!req) return s;
          const products = s.products.map((p) => ({ ...p }));
          const movements: StockMovement[] = [];
          const actor = s.users.find((u) => u.role === s.actingRole)!;

          const lines = req.lines.map((line) => {
            const alloc = allocations.find((a) => a.lineId === line.id);
            if (!alloc || alloc.qty <= 0) return line;
            const p = products.find((x) => x.id === line.productId)!;
            const remaining = line.requestedQty - line.issuedQty;
            const qty = Math.min(alloc.qty, available(p), remaining);
            if (qty <= 0) return line;
            p.onHand -= qty;
            movements.push({
              id: uid("m"), productId: p.id, qty: -qty, type: "issue",
              refType: "requisition", refCode: req.code,
              userId: actor.id, at: new Date().toISOString(),
            });
            return { ...line, issuedQty: line.issuedQty + qty };
          });

          const status = recomputeStatus(lines);
          const stillShort = lines.some((l) => l.issuedQty < l.requestedQty);

          return {
            products,
            stockMovements: [...movements, ...s.stockMovements],
            requisitions: s.requisitions.map((r) =>
              r.id === reqId
                ? { ...r, lines, status: stillShort ? "partially_issued" : status }
                : r
            ),
            audit: [{
              id: uid("a"), userId: actor.id, action: "Issued stock",
              target: req.code, at: new Date().toISOString(),
            }, ...s.audit],
          };
        }),

      escalateToPurchaseRequest: (reqId, userId) => {
        const s = get();
        const req = s.requisitions.find((r) => r.id === reqId)!;
        const shortLines = req.lines
          .filter((l) => l.issuedQty < l.requestedQty)
          .map((l) => ({ productId: l.productId, qty: l.requestedQty - l.issuedQty }));

        const prId = uid("pr");
        const prCode = `PR-${2000 + s.purchaseRequests.length + 31}`;
        const pr: PurchaseRequest = {
          id: prId, code: prCode,
          requisitionId: reqId,
          lines: shortLines,
          reason: `Shortage fulfilment for ${req.code} — ${req.department}`,
          status: "pending_approval",
          createdAt: new Date().toISOString(),
          quotations: s.suppliers.map((sup, i) => ({
            id: uid("q"),
            supplierId: sup.id,
            lines: shortLines.map((l) => ({
              productId: l.productId,
              unitPrice: Math.round(
                (s.products.find((p) => p.id === l.productId)?.lastUnitCost ?? 1000) *
                  PRICE_MULTIPLIER[i]
              ),
            })),
            leadDays: LEAD_DAYS[i],
            note: QUOTE_NOTES[i],
          })),
        };

        set({
          purchaseRequests: [pr, ...s.purchaseRequests],
          requisitions: s.requisitions.map((r) =>
            r.id === reqId ? { ...r, status: "escalated", purchaseRequestId: prId } : r
          ),
          audit: [{
            id: uid("a"), userId, action: "Escalated shortage → PR",
            target: prCode, at: new Date().toISOString(),
          }, ...s.audit],
        });
        return prId;
      },

      approvePurchaseRequest: (prId, userId) => {
        const s = get();
        const pr = s.purchaseRequests.find((p) => p.id === prId);
        if (!pr) return;
        set({
          purchaseRequests: s.purchaseRequests.map((p) =>
            p.id === prId ? { ...p, status: "quotations" } : p
          ),
          audit: [{
            id: uid("a"), userId, action: "Approved purchase request",
            target: pr.code, at: new Date().toISOString(),
          }, ...s.audit],
        });
      },

      selectQuotation: (prId, qId, userId) => {
        const s = get();
        const pr = s.purchaseRequests.find((p) => p.id === prId);
        if (!pr) return;
        set({
          purchaseRequests: s.purchaseRequests.map((p) =>
            p.id === prId ? { ...p, status: "supplier_selected", selectedQuotationId: qId } : p
          ),
          audit: [{
            id: uid("a"), userId, action: "Selected supplier quotation",
            target: pr.code, at: new Date().toISOString(),
          }, ...s.audit],
        });
      },

      generatePurchaseOrder: (prId, userId) =>
        set((s) => {
          const pr = s.purchaseRequests.find((p) => p.id === prId)!;
          const q = pr.quotations.find((x) => x.id === pr.selectedQuotationId)!;
          const po: PurchaseOrder = {
            id: uid("po"),
            code: `PO-${3000 + s.purchaseOrders.length + 17}`,
            supplierId: q.supplierId,
            purchaseRequestId: prId,
            lines: pr.lines.map((l) => ({
              ...l,
              unitPrice: q.lines.find((x) => x.productId === l.productId)?.unitPrice ?? 0,
            })),
            received: [],
            createdAt: new Date().toISOString(),
          };
          return {
            purchaseOrders: [po, ...s.purchaseOrders],
            purchaseRequests: s.purchaseRequests.map((p) =>
              p.id === prId ? { ...p, status: "po_generated", purchaseOrderId: po.id } : p
            ),
            audit: [{
              id: uid("a"), userId, action: "Generated purchase order",
              target: po.code, at: new Date().toISOString(),
            }, ...s.audit],
          };
        }),

      receivePurchaseOrder: (poId, lines, userId) =>
        set((s) => {
          const po = s.purchaseOrders.find((p) => p.id === poId)!;
          const products = s.products.map((p) => ({ ...p }));
          const movements: StockMovement[] = [];

          for (const l of lines) {
            const prod = products.find((p) => p.id === l.productId);
            if (!prod || l.qty <= 0) continue;
            prod.onHand += l.qty;
            movements.push({
              id: uid("m"), productId: prod.id, qty: l.qty, type: "receive",
              refType: "purchase_order", refCode: po.code,
              userId, at: new Date().toISOString(),
            });
          }

          const pr = s.purchaseRequests.find((p) => p.id === po.purchaseRequestId);
          const reqId = pr?.requisitionId;

          return {
            products,
            stockMovements: [...movements, ...s.stockMovements],
            purchaseOrders: s.purchaseOrders.map((p) =>
              p.id === poId ? { ...p, received: [...p.received, ...lines] } : p
            ),
            purchaseRequests: s.purchaseRequests.map((p) =>
              p.id === po.purchaseRequestId ? { ...p, status: "received" } : p
            ),
            requisitions: s.requisitions.map((r) =>
              r.id === reqId ? { ...r, status: "awaiting_stock" } : r
            ),
            audit: [{
              id: uid("a"), userId, action: "Received stock",
              target: po.code, at: new Date().toISOString(),
            }, ...s.audit],
          };
        }),

      addIncome: (entry) =>
        set((s) => {
          const actor = s.users.find((u) => u.role === s.actingRole)!;
          return {
            income: [
              { ...entry, id: uid("inc"), recordedBy: actor.id },
              ...s.income,
            ],
            audit: [{
              id: uid("a"), userId: actor.id,
              action: "Recorded income",
              target: `FRw ${entry.amount.toLocaleString()}`,
              at: new Date().toISOString(),
            }, ...s.audit],
          };
        }),

      addExpense: (entry) =>
        set((s) => {
          const actor = s.users.find((u) => u.role === s.actingRole)!;
          return {
            expenses: [
              { ...entry, id: uid("exp"), recordedBy: actor.id },
              ...s.expenses,
            ],
            audit: [{
              id: uid("a"), userId: actor.id,
              action: "Recorded expense",
              target: `FRw ${entry.amount.toLocaleString()}`,
              at: new Date().toISOString(),
            }, ...s.audit],
          };
        }),

      reset: () =>
        set({
          actingRole: "md",
          users: seed.USERS, grants: seed.GRANTS, products: seed.PRODUCTS,
          suppliers: seed.SUPPLIERS, requisitions: seed.REQUISITIONS,
          purchaseRequests: seed.PURCHASE_REQUESTS, purchaseOrders: seed.PURCHASE_ORDERS,
          stockMovements: seed.STOCK_MOVEMENTS, audit: seed.AUDIT,
          income: seed.INCOME,
          expenses: seed.EXPENSES,
          theme: "dark",
        }),
    }),
    { name: "erp-demo-v2" }
  )
);

export const useCurrentUser = () => {
  const users = useERP((s) => s.users);
  const role = useERP((s) => s.actingRole);
  return users.find((u) => u.role === role)!;
};