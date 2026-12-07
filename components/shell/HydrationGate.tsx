"use client";
import { useEffect, useState } from "react";

export function HydrationGate({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!mounted) {
    return (
      <div className="fixed inset-0 z-[100] grid place-items-center bg-ink">
        <div className="flex flex-col items-center gap-4">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-amber text-sm font-bold text-ink shadow-[0_0_40px_-8px_rgba(232,163,61,0.6)]">
            B
          </div>
          <div className="text-[11px] uppercase tracking-[0.2em] text-muted">
            Loading workspace
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}