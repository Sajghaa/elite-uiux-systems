export type Role = "md" | "manager" | "storekeeper" | "chef" | "barista" | "waiter";

export type Permission =
  | "requisition.create" | "requisition.verify" | "requisition.issue"
  | "requisition.approve" | "pr.create" | "pr.verify" | "pr.approve"
  | "po.create" | "stock.receive" | "stock.adjust"
  | "payment.approve" | "report.export" | "admin.manage";

export type User = {
  id: string; name: string; role: Role; department: string; initials: string;
};

export type Product = {
  id: string; sku: string; name: string; category: string; unit: string;
  onHand: number; damaged: number; expired: number; minLevel: number;
  lastUnitCost: number;
};

export type Supplier = {
  id: string; name: string; tin: string; phone: string; active: boolean;
};

export type RequisitionLine = {
  id: string; productId: string; requestedQty: number; issuedQty: number;
};

export type RequisitionStatus =
  | "submitted" | "partially_issued" | "escalated"
  | "awaiting_stock" | "fully_issued" | "rejected";

export type Requisition = {
  id: string; code: string; requesterId: string; department: string;
  note: string; createdAt: string; status: RequisitionStatus;
  lines: RequisitionLine[]; purchaseRequestId?: string;
};

export type Quotation = {
  id: string;
  supplierId: string;
  lines: { productId: string; unitPrice: number }[];
  leadDays: number;
  note: string;
};

export type PurchaseRequestStatus =
  | "pending_verification" | "pending_approval" | "approved"
  | "quotations" | "supplier_selected" | "po_generated" | "received";

export type PurchaseRequest = {
  id: string; code: string; requisitionId?: string;
  lines: { productId: string; qty: number }[];
  reason: string; status: PurchaseRequestStatus; createdAt: string;
  quotations: Quotation[]; selectedQuotationId?: string; purchaseOrderId?: string;
};

export type PurchaseOrder = {
  id: string; code: string; supplierId: string; purchaseRequestId: string;
  lines: { productId: string; qty: number; unitPrice: number }[];
  received: { productId: string; qty: number }[];
  createdAt: string;
};

export type StockMovement = {
  id: string; productId: string; qty: number; // +in / -out
  type: "receive" | "issue" | "damage" | "expire" | "adjust";
  refType: "requisition" | "purchase_order" | "adjustment";
  refCode: string; userId: string; at: string;
};

export type AuditEntry = {
  id: string; userId: string; action: string; target: string; at: string;
};

export type Grants = {
  managerCanApproveRequisition: boolean;
  managerCanApprovePayment: boolean;
  requisitionApprovalLimit: number;
};

export type IncomeCategory = "food_sales" | "beverage_sales" | "catering" | "other";
export type ExpenseCategory = "food" | "drinks" | "hygiene" | "utilities" | "wages" | "other";
export type PaymentMethod = "cash" | "momo" | "bank";

export type IncomeEntry = {
  id: string;
  date: string;
  category: IncomeCategory;
  amount: number;
  note: string;
  source: "pos" | "manual" | "invoice";
  recordedBy: string;
};

export type ExpenseEntry = {
  id: string;
  date: string;
  category: ExpenseCategory;
  amount: number;
  note: string;
  supplierId?: string;
  purchaseOrderId?: string;
  paymentMethod: PaymentMethod;
  recordedBy: string;
};