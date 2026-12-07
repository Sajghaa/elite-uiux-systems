"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard, ClipboardList, ShoppingCart, Package,
  Truck, FileBarChart, Settings2, Command as CommandIcon, Search, Wallet, Sun, Moon
} from "lucide-react";
import { RoleSwitcher } from "./RoleSwitcher";
import { MobileNav } from "./MobileNav";
import { CommandPalette } from "./CommandPalette";
import { WelcomeScreen } from "./WelcomeScreen";
import { clsx } from "clsx";
import { useERP } from "@/lib/store";

const NAV = [
  { href: "/",             label: "Dashboard",      icon: LayoutDashboard },
  { href: "/requisitions", label: "Requisitions",   icon: ClipboardList },
  { href: "/procurement",  label: "Procurement",    icon: ShoppingCart },
  { href: "/stock",        label: "Stock",          icon: Package },
  { href: "/suppliers",    label: "Suppliers",      icon: Truck },
  { href: "/finance",      label: "Finance",        icon: Wallet },
  { href: "/reports",      label: "Reports",        icon: FileBarChart },
  { href: "/admin",        label: "Administration", icon: Settings2 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { theme, setTheme } = useERP();
  const path = usePathname();
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("light");
      root.classList.remove("dark");
    } else {
      root.classList.add("dark");
      root.classList.remove("light");
    }
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-ink/60 px-4 py-6 lg:flex">
        <div className="mb-8 flex items-center gap-2 px-2">
          <div className="grid h-7 w-7 place-items-center rounded-md bg-amber text-[11px] font-bold text-ink">B</div>
          <span className="text-sm font-semibold tracking-tight">Boards Cafe</span>
        </div>

        <button
          onClick={() => setPaletteOpen(true)}
          className="mb-4 flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-xs text-muted hover:bg-surface-2"
        >
          <Search size={12} />
          <span className="flex-1 text-left">Search</span>
          <kbd className="flex items-center gap-0.5 rounded border border-line bg-surface-2 px-1 py-0.5 text-[9px]">
            <CommandIcon size={8} /> K
          </kbd>
        </button>

        <nav className="space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? path === "/" : path.startsWith(href);
            return (
              <Link
                key={href} href={href}
                className={clsx(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                  active ? "bg-surface-2 text-ivory" : "text-muted hover:bg-surface-2/60 hover:text-ivory"
                )}
              >
                <Icon size={16} strokeWidth={1.8} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto rounded-lg border border-line bg-surface p-3 text-xs text-muted">
          <div className="mb-1 font-medium text-ivory">Warehouse · Kigali</div>
          Single-location deployment · Phase 1
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-line bg-ink/80 px-4 backdrop-blur lg:px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="grid h-7 w-7 place-items-center rounded-md bg-amber text-[11px] font-bold text-ink">B</div>
            <span className="text-sm font-semibold">Boards</span>
          </div>
          <div className="hidden text-sm text-muted lg:block">Operations console</div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPaletteOpen(true)}
              className="rounded-lg border border-line bg-surface p-2 text-muted hover:bg-surface-2 lg:hidden"
              aria-label="Search"
            >
              <Search size={14} />
            </button>
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="rounded-lg border border-line bg-surface p-2 text-muted hover:bg-surface-2 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            <RoleSwitcher />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 pb-24 lg:px-6 lg:py-8 lg:pb-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={path}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <MobileNav />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <WelcomeScreen />
    </div>
  );
}