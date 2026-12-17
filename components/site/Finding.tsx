import { Section } from "./Section";
import { computeGas, formatGas, getScheme } from "@/lib/gas";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";

const mldsa = getScheme("mldsa65");
const b = computeGas({ scheme: mldsa, otherExecutionGas: 0 });

export function Finding() {
  return (
    <Section
      id="why"
      label="How it works"
      title="Sending the signature costs more than checking it"
      lede="BSC charges extra for transactions that are mostly data. If a transaction carries a lot of bytes but does very little work, it stops paying the normal rate per byte and pays 2.5 times that instead. A post-quantum signature is exactly that kind of transaction: huge, and barely any work."
    >
      <Stagger className="grid gap-px border border-line bg-line lg:grid-cols-3">
        <StaggerItem className="h-full">
          <Card
            step="01"
            title="The signature is enormous"
            body={
              <>
                ML-DSA-65 needs a {formatGas(mldsa.publicKeyBytes)}-byte public
                key and a {formatGas(mldsa.signatureBytes)}-byte signature. With
                the message, that is{" "}
                <strong className="num text-text">
                  {formatGas(mldsa.inputBytes)} bytes
                </strong>{" "}
                to send — about 81 times the size of a normal signature.
              </>
            }
          />
        </StaggerItem>
        <StaggerItem className="h-full">
          <Card
            step="02"
            title="So the higher rate kicks in"
            body={
              <>
                Normally a byte of data costs{" "}
                <strong className="num text-text">16 gas</strong>. For
                data-heavy transactions like this one, the chain charges{" "}
                <strong className="num text-text">40</strong> instead — a minimum
                price based purely on size, which the cheap signature check cannot
                bring down.
              </>
            }
          />
        </StaggerItem>
        <StaggerItem className="h-full">
          <Card
            step="03"
            title="And the check is far too cheap to help"
            body={
              <>
                You only go back to the normal rate once the transaction does{" "}
                <strong className="num text-warn">
                  {formatGas(b.floorEscapeExecutionGas)} gas
                </strong>{" "}
                of other work. Checking the signature costs{" "}
                {formatGas(mldsa.verifyGas)}. Nowhere near enough — so you pay the
                higher rate.
              </>
            }
          />
        </StaggerItem>
      </Stagger>

      {/* The formula, stated plainly. */}
      <div className="mt-px border border-t-0 border-line bg-bg-sunken px-5 py-6 sm:px-8">
        <div className="rule-label">BEP-496 · the rule, as written</div>
        <pre className="num mt-4 overflow-x-auto text-xs leading-relaxed text-text-dim sm:text-sm">
          {`tokens   = zero_bytes + nonzero_bytes * 4
standard = 4  * tokens + execution_gas
floor    = 10 * tokens

tx.gasUsed = 21,000 + max(standard, floor)`}
        </pre>
        <p className="mt-4 max-w-2xl text-xs leading-relaxed text-text-faint">
          A <span className="num text-text-dim">token</span> here is the spec&rsquo;s
          own unit for measuring calldata — nothing to do with coins. One byte
          counts as 4 of them. You are charged whichever of the two lines comes
          out higher.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Row
            label="Normal rate — what people assume you pay"
            value={`${formatGas(b.standardCalldataGas + b.executionGas)} gas`}
            dim
          />
          <Row
            label="Minimum charge — what you actually pay"
            value={`${formatGas(b.floorGas)} gas`}
            accent
          />
        </div>
      </div>
    </Section>
  );
}

function Card({
  step,
  title,
  body,
}: {
  step: string;
  title: string;
  body: React.ReactNode;
}) {
  return (
    <div className="h-full bg-bg-raised px-5 py-6 sm:px-6">
      <div className="num text-xs text-accent-dim">{step}</div>
      <h3 className="mt-3 font-medium text-text">{title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-text-dim">{body}</p>
    </div>
  );
}

function Row({
  label,
  value,
  accent,
  dim,
}: {
  label: string;
  value: string;
  accent?: boolean;
  dim?: boolean;
}) {
  return (
    <div
      className={`flex items-baseline justify-between gap-4 border-l-2 py-2 pl-4 ${
        accent ? "border-accent" : "border-line-bright"
      }`}
    >
      <span className="text-sm text-text-dim">{label}</span>
      <span
        className={`num text-sm font-medium ${
          accent ? "text-accent" : dim ? "text-text-faint" : "text-text"
        }`}
      >
        {value}
      </span>
    </div>
  );
}
