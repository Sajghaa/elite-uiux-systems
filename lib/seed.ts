import type {
  AuditEntry, Grants, Product, PurchaseOrder, PurchaseRequest,
  Requisition, StockMovement, Supplier, User, ExpenseEntry, IncomeEntry
} from "./types";

const now = Date.now();
const iso = (minAgo: number) => new Date(now - minAgo * 60_000).toISOString();

const WEEK = 7 * 24 * 60 * 60 * 1000;
const T0 = Date.now();

export const USERS: User[] = [
  { id: "u_md",   name: "Aline Uwase",     role: "md",          department: "Executive",    initials: "AU" },
  { id: "u_mgr",  name: "Eric Habimana",   role: "manager",     department: "Operations",   initials: "EH" },
  { id: "u_sk",   name: "Jean Bosco",      role: "storekeeper", department: "Warehouse",    initials: "JB" },
  { id: "u_chef", name: "Claudine Mukamana", role: "chef",      department: "Kitchen",      initials: "CM" },
  { id: "u_bar",  name: "Patrick Niyonsaba", role: "barista",   department: "Bar",          initials: "PN" },
  { id: "u_wait", name: "Sandrine Ingabire", role: "waiter",    department: "Floor",        initials: "SI" },
];

export const GRANTS: Grants = {
  managerCanApproveRequisition: false,
  managerCanApprovePayment: false,
  requisitionApprovalLimit: 50_000,
};

export const SUPPLIERS: Supplier[] = [
  { id: "s1", name: "Kigali Fresh Foods Ltd",  tin: "102938475", phone: "+250 788 120 344", active: true },
  { id: "s2", name: "Nyabugogo Wholesale Co.", tin: "204857392", phone: "+250 788 551 902", active: true },
  { id: "s3", name: "Akagera Supply Group",    tin: "309182746", phone: "+250 789 003 118", active: true },
];

export const PRODUCTS: Product[] = [
  { id: "p_rice",  sku: "DRY-RICE-25", name: "Long Grain Rice",   category: "Dry Goods", unit: "kg",  onHand: 3,   damaged: 0, expired: 0, minLevel: 20, lastUnitCost: 1_450 },
  { id: "p_oil",   sku: "OIL-VEG-20",  name: "Vegetable Oil",     category: "Dry Goods", unit: "L",   onHand: 5,   damaged: 0, expired: 0, minLevel: 15, lastUnitCost: 3_200 },
  { id: "p_tom",   sku: "FRH-TOM-01",  name: "Tomatoes",          category: "Fresh",     unit: "kg",  onHand: 24,  damaged: 2, expired: 0, minLevel: 10, lastUnitCost: 900 },
  { id: "p_beef",  sku: "MTB-BEEF-01", name: "Beef",              category: "Butchery",  unit: "kg",  onHand: 18,  damaged: 0, expired: 1, minLevel: 12, lastUnitCost: 6_800 },
  { id: "p_milk",  sku: "DAI-MLK-01",  name: "Fresh Milk",        category: "Dairy",     unit: "L",   onHand: 40,  damaged: 0, expired: 0, minLevel: 25, lastUnitCost: 1_100 },
  { id: "p_cof",   sku: "BEV-COF-01",  name: "Roasted Coffee",    category: "Beverage",  unit: "kg",  onHand: 9,   damaged: 0, expired: 0, minLevel: 8,  lastUnitCost: 12_500 },
  { id: "p_cup",   sku: "PKG-CUP-01",  name: "Paper Cups",        category: "Packaging", unit: "pcs", onHand: 800, damaged: 40, expired: 0, minLevel: 300, lastUnitCost: 45 },
  { id: "p_det",   sku: "HYG-DET-01",  name: "Detergent",         category: "Hygiene",   unit: "L",   onHand: 6,   damaged: 0, expired: 0, minLevel: 10, lastUnitCost: 2_400 },
  { id: "p_flour", sku: "DRY-FLR-01",  name: "Wheat Flour",       category: "Dry Goods", unit: "kg",  onHand: 32,  damaged: 0, expired: 0, minLevel: 15, lastUnitCost: 1_250 },
  { id: "p_sugar", sku: "DRY-SGR-01",  name: "Sugar",             category: "Dry Goods", unit: "kg",  onHand: 11,  damaged: 0, expired: 0, minLevel: 15, lastUnitCost: 1_600 },
];

/** REQ-1042 — the demo star. Chef asks 10kg rice, 5L oil. Only 3kg rice exists. */
export const REQUISITIONS: Requisition[] = [
  {
    id: "r1042", code: "REQ-1042", requesterId: "u_chef", department: "Kitchen",
    note: "Lunch service preparation — week 49", createdAt: iso(14), status: "submitted",
    lines: [
      { id: "l1", productId: "p_rice", requestedQty: 10, issuedQty: 0 },
      { id: "l2", productId: "p_oil",  requestedQty: 5,  issuedQty: 0 },
    ],
  },
  {
    id: "r1041", code: "REQ-1041", requesterId: "u_bar", department: "Bar",
    note: "Weekly bar restock", createdAt: iso(190), status: "fully_issued",
    lines: [{ id: "l3", productId: "p_cof", requestedQty: 2, issuedQty: 2 }],
  },
  {
    id: "r1040", code: "REQ-1040", requesterId: "u_wait", department: "Floor",
    note: "Service station supplies", createdAt: iso(430), status: "fully_issued",
    lines: [{ id: "l4", productId: "p_cup", requestedQty: 100, issuedQty: 100 }],
  },
];

export const PURCHASE_REQUESTS: PurchaseRequest[] = [];
export const PURCHASE_ORDERS: PurchaseOrder[] = [];

export const STOCK_MOVEMENTS: StockMovement[] = [
  { id: "m1", productId: "p_cof", qty: -2, type: "issue", refType: "requisition", refCode: "REQ-1041", userId: "u_sk", at: iso(180) },
  { id: "m2", productId: "p_cup", qty: -100, type: "issue", refType: "requisition", refCode: "REQ-1040", userId: "u_sk", at: iso(420) },
];

export const AUDIT: AuditEntry[] = [
  { id: "a1", userId: "u_bar",  action: "Submitted requisition", target: "REQ-1041", at: iso(190) },
  { id: "a2", userId: "u_sk",   action: "Issued stock",          target: "REQ-1041", at: iso(180) },
  { id: "a3", userId: "u_wait", action: "Submitted requisition", target: "REQ-1040", at: iso(430) },
];

// 12 weeks of income — food sales trending up ~30%
export const INCOME: IncomeEntry[] = [
  ...Array.from({ length: 12 }, (_, i) => {
    const weeksBack = 11 - i;
    const base = 780_000 + i * 22_000;
    const wave = Math.round(Math.sin(i / 2) * 0.08 * base);
    return {
      id: `inc_food_${i}`,
      date: new Date(T0 - weeksBack * WEEK).toISOString(),
      category: "food_sales" as const,
      amount: base + wave,
      note: `Week ${i + 1} food sales`,
      source: "pos" as const,
      recordedBy: "u_md",
    };
  }),
  ...Array.from({ length: 12 }, (_, i) => {
    const weeksBack = 11 - i;
    const base = 420_000 + i * 12_000;
    const wave = Math.round(Math.cos(i / 3) * 0.1 * base);
    return {
      id: `inc_bev_${i}`,
      date: new Date(T0 - weeksBack * WEEK + 86_400_000).toISOString(),
      category: "beverage_sales" as const,
      amount: base + wave,
      note: `Week ${i + 1} beverage sales`,
      source: "pos" as const,
      recordedBy: "u_md",
    };
  }),
  {
    id: "inc_cat_1",
    date: new Date(T0 - 3 * WEEK).toISOString(),
    category: "catering",
    amount: 1_450_000,
    note: "Corporate event catering — Bank of Kigali",
    source: "invoice",
    recordedBy: "u_md",
  },
];

// 12 weeks of operating expenses — food + drinks + monthly utilities/wages
export const EXPENSES: ExpenseEntry[] = [
  ...Array.from({ length: 12 }, (_, i) => {
    const weeksBack = 11 - i;
    const base = 320_000;
    const wave = Math.round(Math.sin(i / 2) * 40_000);
    return {
      id: `exp_food_${i}`,
      date: new Date(T0 - weeksBack * WEEK + 2 * 86_400_000).toISOString(),
      category: "food" as const,
      amount: base + wave,
      note: `Food purchases — week ${i + 1}`,
      supplierId: "s1",
      paymentMethod: "momo" as const,
      recordedBy: "u_md",
    };
  }),
  ...Array.from({ length: 12 }, (_, i) => {
    const weeksBack = 11 - i;
    const base = 180_000;
    const wave = Math.round(Math.cos(i / 3) * 20_000);
    return {
      id: `exp_drinks_${i}`,
      date: new Date(T0 - weeksBack * WEEK + 3 * 86_400_000).toISOString(),
      category: "drinks" as const,
      amount: base + wave,
      note: `Drinks restock — week ${i + 1}`,
      supplierId: "s2",
      paymentMethod: "cash" as const,
      recordedBy: "u_md",
    };
  }),
  ...Array.from({ length: 3 }, (_, i) => {
    const weeksBack = (2 - i) * 4;
    return {
      id: `exp_util_${i}`,
      date: new Date(T0 - weeksBack * WEEK).toISOString(),
      category: "utilities" as const,
      amount: 480_000 + i * 15_000,
      note: "Electricity & water — monthly",
      paymentMethod: "bank" as const,
      recordedBy: "u_md",
    };
  }),
  ...Array.from({ length: 3 }, (_, i) => {
    const weeksBack = (2 - i) * 4;
    return {
      id: `exp_wage_${i}`,
      date: new Date(T0 - weeksBack * WEEK + 86_400_000).toISOString(),
      category: "wages" as const,
      amount: 2_400_000 + i * 80_000,
      note: "Staff wages — monthly",
      paymentMethod: "bank" as const,
      recordedBy: "u_md",
    };
  }),
];