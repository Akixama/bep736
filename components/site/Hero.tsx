"use client";

import DotGrid from "@/components/reactbits/DotGrid";
import "@/components/reactbits/DotGrid.css";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { computeGas, getScheme } from "@/lib/gas";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Countdown } from "./Countdown";

const scheme = getScheme("mldsa65");
// A verification-only transaction: the precompile and nothing else of substance.
const bare = computeGas({ scheme, otherExecutionGas: 0 });

export function Hero() {
  const sharePct = bare.verifyShareOfMarginal * 100;

  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      {/* React Bits DotGrid, refitted to project tokens. */}
      <div className="absolute inset-0 -z-10">
        <DotGrid
          dotSize={2}
          gap={24}
          baseColor="#333b4a"
          activeColor="#f0b90b"
          proximity={130}
          shockRadius={240}
          shockStrength={4}
          glow={0.35}
          fade={0.12}
        />
      </div>
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-bg/10 to-bg"
        aria-hidden
      />

      <div className="mx-auto w-full max-w-5xl px-6 pt-20 pb-24 sm:pt-28 sm:pb-32">
        <Reveal y={8}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rule-label border border-line-bright bg-bg-sunken px-2 py-1">
              BEP-736 · Draft
            </span>
            <span className="rule-label flex items-center gap-2 border border-line-bright bg-bg-sunken px-2 py-1">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
              </span>
              Chapel testnet · 21 Dec, 06:30 UTC
            </span>
          </div>
        </Reveal>

        <Reveal delay={0.04}>
          <Countdown />
        </Reveal>

        <Reveal delay={0.08}>
          <h1 className="mt-8 max-w-3xl text-4xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-6xl">
          The <span className="num text-accent">9,000 gas</span> everyone is
          quoting is{" "}
          <span className="num text-accent">{sharePct.toFixed(1)}%</span> of
          what it actually costs.
          </h1>
        </Reveal>

        <Reveal delay={0.16}>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text-dim text-pretty">
            BNB Smart Chain is adding post-quantum signature verification. The
            9,000 gas figure is what the chain charges to check the signature.
            But an ML-DSA-65 signature is 5,293 bytes, and sending that much
            data costs far more than checking it does. Almost all of the real
            price is delivery, not verification.
          </p>
        </Reveal>

        <Stagger
          delay={0.24}
          gap={0.1}
          className="mt-12 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-3"
        >
          <StaggerItem className="h-full">
            <Stat
              label="The fee people quote"
              value={scheme.verifyGas}
              tone="dim"
              foot="BEP-736 §4.4"
            />
          </StaggerItem>
          <StaggerItem className="h-full">
            <Stat
              label="What one check really costs"
              value={bare.marginalGas}
              tone="accent"
              foot="including the data charge"
            />
          </StaggerItem>
          <StaggerItem className="h-full">
            <Stat
              label="Times bigger"
              value={bare.marginalGas / scheme.verifyGas}
              tone="warn"
              suffix="×"
              decimals={1}
              foot="BEP-496 / EIP-7623"
            />
          </StaggerItem>
        </Stagger>

        <Reveal delay={0.5}>
          <p className="mt-6 max-w-2xl text-sm text-text-faint">
            Worked out from the published specifications, not measured on a live
            chain. Every number is sourced at the bottom of the page.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function Stat({
  label,
  value,
  foot,
  tone = "dim",
  suffix,
  decimals = 0,
}: {
  label: string;
  value: number;
  foot: string;
  tone?: "dim" | "accent" | "warn";
  suffix?: string;
  decimals?: number;
}) {
  const color =
    tone === "accent"
      ? "text-accent"
      : tone === "warn"
        ? "text-warn"
        : "text-text";

  return (
    <div className="h-full bg-bg-raised px-5 py-6">
      <div className="rule-label">{label}</div>
      <div className={`num mt-3 text-3xl font-semibold sm:text-4xl ${color}`}>
        <NumberTicker value={value} decimalPlaces={decimals} />
        {suffix}
      </div>
      <div className="mt-2 text-xs text-text-faint">{foot}</div>
    </div>
  );
}
