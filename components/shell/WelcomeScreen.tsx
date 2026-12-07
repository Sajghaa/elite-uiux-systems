"use client";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useERP } from "@/lib/store";
import { ROLE_LABEL } from "@/lib/permissions";

const ENTRIES = [
  { role: "md" as const,          tagline: "Full authority · approvals · delegation" },
  { role: "manager" as const,     tagline: "Verify requests · escalate shortages" },
  { role: "storekeeper" as const, tagline: "Receive stock · issue requisitions" },
  { role: "chef" as const,        tagline: "Request kitchen supplies" },
  { role: "barista" as const,     tagline: "Request bar supplies" },
  { role: "waiter" as const,      tagline: "Request floor supplies" },
];

export function WelcomeScreen() {
  const { entered, enterAs, users } = useERP();

  return (
    <AnimatePresence>
      {!entered && (
        <motion.div
          key="welcome"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="fixed inset-0 z-[90] grid place-items-center bg-ink px-6"
        >
          {/* Ambient glow */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(700px 400px at 30% 20%, rgba(232,163,61,0.10), transparent 60%), radial-gradient(600px 400px at 80% 80%, rgba(108,140,255,0.08), transparent 60%)",
            }}
          />
          <div className="relative w-full max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-center"
            >
              <div className="mx-auto mb-6 grid h-12 w-12 place-items-center rounded-xl bg-amber text-lg font-bold text-ink shadow-[0_0_60px_-8px_rgba(232,163,61,0.8)]">
                B
              </div>
              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                Boards <span className="text-amber">Cafe</span>
              </h1>
              <p className="mx-auto mt-3 max-w-md text-sm text-muted">
                A single request — from Chef's phone to Managing Director's desk.
                Pick a role to enter the console.
              </p>
            </motion.div>

            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ENTRIES.map((e, i) => {
                const user = users.find((u) => u.role === e.role)!;
                return (
                  <motion.button
                    key={e.role}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.2 + i * 0.05 }}
                    onClick={() => enterAs(e.role)}
                    className="group card card-hover flex items-center gap-3 p-4 text-left"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber/15 text-xs font-semibold text-amber">
                      {user.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium">{user.name}</div>
                      <div className="truncate text-[11px] text-muted">
                        {ROLE_LABEL[e.role]} · {e.tagline}
                      </div>
                    </div>
                    <ArrowRight size={14} className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-amber" />
                  </motion.button>
                );
              })}
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="mt-8 text-center text-[11px] uppercase tracking-[0.2em] text-muted"
            >
              Interactive prototype · Phase 2 deliverable
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}