"use client";
import { create } from "zustand";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

type Toast = { id: string; title: string; desc?: string; type: "success" | "error" };
type ToastStore = {
  toasts: Toast[];
  add: (t: Omit<Toast, "id">) => void;
  remove: (id: string) => void;
};

export const useToast = create<ToastStore>((set) => ({
  toasts: [],
  add: (t) => {
    const id = Math.random().toString(36).slice(2);
    set((s) => ({ toasts: [...s.toasts, { ...t, id }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), 4000);
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}));

export function Toaster() {
  const { toasts, remove } = useToast();
  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex w-80 flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-line bg-surface p-4 shadow-2xl"
          >
            {t.type === "success" ? (
              <CheckCircle2 size={18} className="text-green shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={18} className="text-red shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <div className="text-sm font-medium text-ivory">{t.title}</div>
              {t.desc && <div className="mt-1 text-xs text-muted">{t.desc}</div>}
            </div>
            <button onClick={() => remove(t.id)} className="text-muted hover:text-ivory">
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}