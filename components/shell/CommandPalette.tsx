"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Search, LayoutDashboard, ClipboardList, ShoppingCart, Package,
  Truck, FileBarChart, Settings2, Package2, ArrowRight, Wallet
} from "lucide-react";
import { useERP } from "@/lib/store";
import { clsx } from "clsx";

const PAGES = [
  { href: "/",             label: "Dashboard",    icon: LayoutDashboard },
  { href: "/requisitions", label: "Requisitions", icon: ClipboardList },
  { href: "/procurement",  label: "Procurement",  icon: ShoppingCart },
  { href: "/stock",        label: "Stock",        icon: Package },
  { href: "/suppliers",    label: "Suppliers",    icon: Truck },
  { href: "/reports",      label: "Reports",      icon: FileBarChart },
  { href: "/admin",        label: "Administration", icon: Settings2 },
  { href: "/finance",      label: "Finance",      icon: Wallet },
];

type Result = {
  id: string;
  kind: "page" | "requisition" | "product";
  label: string;
  hint: string;
  href: string;
  Icon: React.ComponentType<{ size?: number }>;
};

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { requisitions, products } = useERP();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const results: Result[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all: Result[] = [
      ...PAGES.map((p) => ({ id: p.href, kind: "page" as const, label: p.label, hint: "Navigate", href: p.href, Icon: p.icon })),
      ...requisitions.map((r) => ({ id: r.id, kind: "requisition" as const, label: r.code, hint: `${r.department} · ${r.status.replace(/_/g, " ")}`, href: `/requisitions/${r.id}`, Icon: ClipboardList })),
      ...products.map((p) => ({ id: p.id, kind: "product" as const, label: p.name, hint: `${p.sku} · ${p.onHand} ${p.unit}`, href: "/stock", Icon: Package2 })),
    ];
    if (!q) return all.slice(0, 8);
    return all.filter((r) => (r.label + " " + r.hint).toLowerCase().includes(q)).slice(0, 10);
  }, [query, requisitions, products]);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    if (e.key === "ArrowUp")   { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    if (e.key === "Enter" && results[active]) { e.preventDefault(); go(results[active].href); }
    if (e.key === "Escape") onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="cp"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[80] flex items-start justify-center bg-ink/70 px-4 pt-[14vh] backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-xl border border-line bg-surface shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <Search size={16} className="text-muted" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActive(0); }}
                onKeyDown={onKey}
                placeholder="Search pages, requisitions, products…"
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
              />
              <kbd className="rounded border border-line bg-surface-2 px-1.5 py-0.5 text-[10px] text-muted">ESC</kbd>
            </div>
            <ul className="max-h-[50vh] overflow-auto scrollbar-thin p-1">
              {results.length === 0 && (
                <li className="px-3 py-8 text-center text-sm text-muted">No results</li>
              )}
              {results.map((r, i) => (
                <li key={r.id}>
                  <button
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(r.href)}
                    className={clsx(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                      i === active ? "bg-amber/10 text-ivory" : "text-muted hover:bg-surface-2"
                    )}
                  >
                    <r.Icon size={14} />
                    <span className="flex-1">
                      <span className="block font-medium text-ivory">{r.label}</span>
                      <span className="block text-[11px] text-muted">{r.hint}</span>
                    </span>
                    {i === active && <ArrowRight size={12} className="text-amber" />}
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t border-line px-4 py-2 text-[10px] uppercase tracking-wider text-muted">
              <span>↑↓ navigate · ⏎ select</span>
              <span>{results.length} results</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}