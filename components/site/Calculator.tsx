"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { Section } from "./Section";
import {
  SCHEMES,
  type SchemeId,
  computeGas,
  feeInBnb,
  formatGas,
  formatUsd,
  getScheme,
} from "@/lib/gas";

/** Rough shapes of real transactions, so the slider means something. */
const PRESETS = [
  { label: "Bare verification", gas: 0 },
  { label: "Token transfer", gas: 35_000 },
  { label: "ERC-4337 userOp", gas: 90_000 },
  { label: "DEX swap", gas: 160_000 },
] as const;

export function Calculator() {
  const [schemeId, setSchemeId] = useState<SchemeId>("mldsa65");
  const [execGas, setExecGas] = useState(0);
  const [gweiInput, setGweiInput] = useState("0.1");
  const [bnbInput, setBnbInput] = useState("600");

  const scheme = getScheme(schemeId);
  const gwei = clampNum(gweiInput, 0, 1000, 0.1);
  const bnbPrice = clampNum(bnbInput, 0, 100_000, 600);

  const g = useMemo(
    () => computeGas({ scheme, otherExecutionGas: execGas }),
    [scheme, execGas],
  );

  const bnb = feeInBnb(g.totalGas, gwei);
  const usd = bnb * bnbPrice;

  // Same transaction shape, but signed with ECDSA — the thing you're trading away.
  const ecdsa = useMemo(
    () => computeGas({ scheme: getScheme("ecdsa"), otherExecutionGas: execGas }),
    [execGas],
  );
  const premium = g.totalGas / ecdsa.totalGas;

  return (
    <Section
      id="calculator"
      label="Calculator"
      title="Work out your own number"
      lede="The minimum charge only applies while your transaction does little else. Give it more work to do and at some point normal pricing takes over. Drag the slider to find where that happens for you."
    >
      <div className="grid gap-px border border-line bg-line lg:grid-cols-[1fr_1.1fr]">
        {/* ── Inputs ───────────────────────────────────────────── */}
        <div className="space-y-8 bg-bg-raised px-5 py-7 sm:px-7">
          <Field label="Signature scheme">
            <div className="grid grid-cols-3 gap-px border border-line-bright bg-line-bright">
              {SCHEMES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSchemeId(s.id)}
                  aria-pressed={schemeId === s.id}
                  className={`num px-2 py-2.5 text-xs transition-colors ${
                    schemeId === s.id
                      ? "bg-accent text-black"
                      : "bg-bg-sunken text-text-dim hover:bg-bg hover:text-text"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-xs text-text-faint">{scheme.note}</p>
          </Field>

          <Field
            label="Other work in the transaction"
            hint="Everything your contract does apart from checking the signature"
          >
            <div className="flex items-baseline justify-between">
              <span className="num text-2xl text-text">
                {formatGas(execGas)}
              </span>
              <span className="rule-label">gas</span>
            </div>
            <input
              type="range"
              min={0}
              max={300_000}
              step={1_000}
              value={execGas}
              onChange={(e) => setExecGas(Number(e.target.value))}
              className="mt-4"
              aria-label="Other execution gas"
            />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setExecGas(p.gas)}
                  className={`border px-2 py-1 text-[11px] transition-colors ${
                    execGas === p.gas
                      ? "border-accent-dim text-accent"
                      : "border-line-bright text-text-faint hover:border-text-faint hover:text-text-dim"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Gas price" hint="gwei">
              <NumInput value={gweiInput} onChange={setGweiInput} />
            </Field>
            <Field label="BNB price" hint="USD, for the fee estimate">
              <NumInput value={bnbInput} onChange={setBnbInput} />
            </Field>
          </div>
        </div>

        {/* ── Output ───────────────────────────────────────────── */}
        <div className="bg-bg-sunken px-5 py-7 sm:px-7">
          <div
            className={`mb-6 flex items-center gap-2.5 border px-3 py-2.5 ${
              g.floorBinds
                ? "border-warn/30 bg-warn/5"
                : "border-ok/30 bg-ok/5"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                g.floorBinds ? "bg-warn" : "bg-ok"
              }`}
              aria-hidden
            />
            <span
              className={`text-xs ${g.floorBinds ? "text-warn" : "text-ok"}`}
            >
              {g.floorBinds
                ? `Paying the minimum charge — ${formatGas(
                    g.floorEscapeExecutionGas - g.executionGas,
                  )} more gas of work would drop you to normal rates`
                : "Past the minimum — now paying normal rates for the data"}
            </span>
          </div>

          <div className="rule-label">Total transaction gas</div>
          <div className="num mt-2 text-4xl font-semibold text-accent sm:text-5xl">
            <NumberTicker value={g.totalGas} />
          </div>
          <div className="num mt-2 text-sm text-text-dim">
            ≈ {bnb.toFixed(6)} BNB · {formatUsd(usd)}
          </div>

          <div className="mt-8 space-y-px border border-line bg-line">
            <Line label="Starting fee, every transaction" value={21_000} />
            <Line
              label="Sending the data, normal rate"
              value={g.standardCalldataGas}
              struck={g.floorBinds}
            />
            <Line
              label="The work, including the check"
              value={g.executionGas}
              struck={g.floorBinds}
            />
            <Line
              label="Minimum charge for the data"
              value={g.floorGas}
              active={g.floorBinds}
              struck={!g.floorBinds}
            />
          </div>

          <RaceBars
            normal={g.standardCalldataGas + g.executionGas}
            minimum={g.floorGas}
          />

          <div className="mt-6 grid grid-cols-2 gap-px border border-line bg-line">
            <Mini
              label="The check is only"
              value={`${(g.verifyShareOfMarginal * 100).toFixed(1)}%`}
              foot="of what you pay"
            />
            <Mini
              label="With a normal signature"
              value={
                scheme.postQuantum ? `${premium.toFixed(1)}× cheaper` : "—"
              }
              foot={
                scheme.postQuantum
                  ? "same transaction, using ECDSA"
                  : "this is the normal signature"
              }
            />
          </div>

          <p className="mt-5 text-xs leading-relaxed text-text-faint">
            Crossed-out lines are the price you would have paid under the other
            rule. You are charged whichever comes out higher, never both.
          </p>
        </div>
      </div>
    </Section>
  );
}

/* ── small pieces ─────────────────────────────────────────────── */

function clampNum(raw: string, min: number, max: number, fallback: number) {
  const n = Number(raw);
  if (!Number.isFinite(n) || raw.trim() === "") return fallback;
  return Math.min(max, Math.max(min, n));
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="rule-label">{label}</div>
      {hint ? (
        <div className="mt-1 mb-3 text-xs text-text-faint">{hint}</div>
      ) : (
        <div className="mb-3" />
      )}
      {children}
    </div>
  );
}

function NumInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <input
      type="text"
      inputMode="decimal"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="num w-full border border-line-bright bg-bg px-3 py-2 text-sm text-text outline-none focus:border-accent-dim"
    />
  );
}

/**
 * The two candidate prices, side by side. You pay the longer bar — this is
 * the max() in the spec, made visible, and it animates as the slider moves.
 */
function RaceBars({
  normal,
  minimum,
}: {
  normal: number;
  minimum: number;
}) {
  const reduced = useReducedMotion();
  const peak = Math.max(normal, minimum, 1);
  const minimumWins = minimum > normal;

  const bars = [
    { key: "normal", label: "Normal rate", value: normal, wins: !minimumWins },
    {
      key: "minimum",
      label: "Minimum charge",
      value: minimum,
      wins: minimumWins,
    },
  ];

  return (
    <div className="mt-8">
      <div className="rule-label mb-3">You pay whichever is higher</div>
      <div className="space-y-3">
        {bars.map((b) => (
          <div key={b.key}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span
                className={`text-xs ${b.wins ? "text-text" : "text-text-faint"}`}
              >
                {b.label}
                {b.wins ? (
                  <span className="ml-2 text-[10px] tracking-wide text-accent uppercase">
                    charged
                  </span>
                ) : null}
              </span>
              <span
                className={`num text-xs ${
                  b.wins ? "text-accent" : "text-text-faint"
                }`}
              >
                {formatGas(b.value)}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden bg-bg">
              <motion.div
                className={`h-full ${b.wins ? "bg-accent" : "bg-line-bright"}`}
                initial={false}
                animate={{ width: `${(b.value / peak) * 100}%` }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 120, damping: 20 }
                }
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Line({
  label,
  value,
  active,
  struck,
}: {
  label: string;
  value: number;
  active?: boolean;
  struck?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 bg-bg-raised px-4 py-3">
      <span
        className={`text-sm ${
          struck ? "text-text-faint line-through" : "text-text-dim"
        }`}
      >
        {label}
      </span>
      <span
        className={`num text-sm ${
          struck
            ? "text-text-faint line-through"
            : active
              ? "font-medium text-accent"
              : "text-text"
        }`}
      >
        {formatGas(value)}
      </span>
    </div>
  );
}

function Mini({
  label,
  value,
  foot,
}: {
  label: string;
  value: string;
  foot: string;
}) {
  return (
    <div className="bg-bg-raised px-4 py-4">
      <div className="rule-label">{label}</div>
      <div className="num mt-2 text-xl text-text">{value}</div>
      <div className="mt-1 text-[11px] text-text-faint">{foot}</div>
    </div>
  );
}
