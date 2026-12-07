"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ClipboardList, ShoppingCart, Package, FileBarChart, Wallet } from "lucide-react";
import { clsx } from "clsx";

const TABS = [
  { href: "/",             label: "Home",    icon: LayoutDashboard },
  { href: "/requisitions", label: "Reqs",    icon: ClipboardList },
  { href: "/procurement",  label: "Proc",    icon: ShoppingCart },
  { href: "/stock",        label: "Stock",   icon: Package },
  { href: "/finance",      label: "Finance", icon: Wallet },
  { href: "/reports",      label: "Report",  icon: FileBarChart },
];

export function MobileNav() {
  const path = usePathname();
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-line bg-ink/90 backdrop-blur lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto flex max-w-lg">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={clsx(
                  "flex flex-col items-center gap-1 py-2.5 text-[10px] transition-colors",
                  active ? "text-amber" : "text-muted"
                )}
              >
                <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}