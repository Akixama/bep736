"use client";

import { motion, useScroll, useSpring } from "motion/react";

const LINKS = [
  { href: "#why", label: "How it works", minor: true },
  { href: "#comparison", label: "Comparison", minor: true },
  { href: "#calculator", label: "Calculator", minor: false },
  { href: "#spec", label: "Spec", minor: false },
];

export function Nav() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-6 px-6 py-3">
        <a href="#top" className="flex shrink-0 items-center gap-2.5">
          <span className="h-2 w-2 shrink-0 bg-accent" aria-hidden />
          <span className="num text-sm font-medium whitespace-nowrap text-text">
            BEP-736
          </span>
          <span className="hidden text-xs whitespace-nowrap text-text-faint sm:inline">
            gas reference
          </span>
        </a>
        <nav className="-mr-2 flex items-center gap-0.5 sm:gap-1">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`px-2 py-1.5 text-xs whitespace-nowrap text-text-dim transition-colors hover:text-text sm:px-3 sm:text-sm ${
                l.minor ? "hidden sm:inline-block" : ""
              }`}
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>

      {/* How far through the page you are. */}
      <motion.div
        aria-hidden
        className="absolute bottom-0 left-0 h-px w-full origin-left bg-accent"
        style={{ scaleX: progress }}
      />
    </header>
  );
}
