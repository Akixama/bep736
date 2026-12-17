"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

/** Chapel testnet activation for the Hooke hard fork. */
export const TESTNET_ACTIVATION = new Date("2026-12-21T06:30:00Z");

type Remaining = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
};

function remainingFrom(target: Date, now: number): Remaining {
  const ms = target.getTime() - now;
  if (ms <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
  }
  const total = Math.floor(ms / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    done: false,
  };
}

export function Countdown({ target = TESTNET_ACTIVATION }: { target?: Date }) {
  // Starts null so the server and the first client render agree; the clock
  // only appears once mounted, which keeps hydration clean.
  const [left, setLeft] = useState<Remaining | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const tick = () => setLeft(remainingFrom(target, Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  if (left?.done) {
    return (
      <div className="mt-5 inline-flex items-center gap-2.5 border border-ok/30 bg-ok/5 px-3.5 py-2.5">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-60" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ok" />
        </span>
        <span className="text-sm text-ok">
          Live on Chapel testnet — figures being checked against the chain
        </span>
      </div>
    );
  }

  const units = [
    { label: "days", value: left?.days },
    { label: "hours", value: left?.hours },
    { label: "mins", value: left?.minutes },
    { label: "secs", value: left?.seconds },
  ];

  return (
    <div className="mt-5">
      <div className="rule-label mb-2.5">Testnet activates in</div>
      <div className="inline-grid grid-cols-4 gap-px border border-line bg-line">
        {units.map((u) => (
          <div
            key={u.label}
            className="min-w-[4.25rem] bg-bg-sunken px-3 py-2.5 text-center sm:min-w-[5rem]"
          >
            <div className="num text-2xl font-semibold text-accent tabular-nums sm:text-3xl">
              {u.value === undefined ? (
                <span className="text-text-faint">--</span>
              ) : (
                <motion.span
                  key={u.label === "secs" ? u.value : undefined}
                  initial={
                    reduced || u.label !== "secs" ? false : { opacity: 0.45 }
                  }
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.25 }}
                  className="inline-block"
                >
                  {String(u.value).padStart(2, "0")}
                </motion.span>
              )}
            </div>
            <div className="mt-1 text-[10px] tracking-[0.14em] text-text-faint uppercase">
              {u.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
