import { Section } from "./Section";
import { SCHEMES, formatGas } from "@/lib/gas";

const SOLIDITY = `// BEP-736 §4.5 — input is packed, no selector, no padding.
function verifyPQ(address verifier, bytes memory input)
    internal view returns (bool)
{
    (bool ok, bytes memory result) = verifier.staticcall(input);
    return ok && result.length == 32 && abi.decode(result, (uint256)) == 1;
}

// input = abi.encodePacked(publicKey, message, signature)
// verifier = 0x71 (ML-DSA-65) or 0x72 (SLH-DSA-SHA2-128s)`;

export function Spec() {
  const pq = SCHEMES.filter((s) => s.postQuantum);

  return (
    <Section
      id="spec"
      label="Reference"
      title="BEP-736, the parts you need"
      lede="Taken from the specification itself. One thing to watch: the input is glued together raw, with no function selector and no padding. If the length is off by a single byte, it returns 0 rather than telling you why."
    >
      <div className="grid gap-px border border-line bg-line lg:grid-cols-2">
        {pq.map((s) => (
          <div key={s.id} className="bg-bg-raised px-5 py-6 sm:px-6">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-medium text-text">{s.name}</h3>
              <code className="num text-sm text-accent">{s.address}</code>
            </div>
            <p className="mt-1 text-xs text-text-faint">{s.full}</p>

            <dl className="mt-5 space-y-px border border-line bg-line">
              <SpecRow k="Public key" v={`${formatGas(s.publicKeyBytes)} bytes`} />
              <SpecRow k="Message" v={`${formatGas(s.messageBytes)} bytes`} />
              <SpecRow k="Signature" v={`${formatGas(s.signatureBytes)} bytes`} />
              <SpecRow
                k="Total input"
                v={`${formatGas(s.inputBytes)} bytes`}
                accent
              />
              <SpecRow k="Fixed gas" v={formatGas(s.verifyGas)} />
            </dl>
          </div>
        ))}
      </div>

      <div className="mt-px border border-t-0 border-line bg-bg-sunken">
        <div className="border-b border-line px-5 py-3 sm:px-6">
          <span className="rule-label">Calling it from Solidity</span>
        </div>
        <pre className="num overflow-x-auto px-5 py-5 text-xs leading-relaxed text-text-dim sm:px-6 sm:text-[13px]">
          {SOLIDITY}
        </pre>
      </div>

      <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-3">
        <Note
          title="A bad signature does not fail loudly"
          body="It returns zero and carries on. Only running out of gas actually reverts. So check the returned value — a call that succeeded tells you nothing."
        />
        <Note
          title="Safe to call read-only"
          body="Neither precompile changes anything, so STATICCALL works. Both addresses are already warm from the start of every transaction once Hooke is live."
        />
        <Note
          title="Tie the message down"
          body="The 32 bytes you sign are entirely up to you. Include the chain, the account and a nonce — otherwise the same signature can be replayed somewhere else."
        />
      </div>
    </Section>
  );
}

function SpecRow({
  k,
  v,
  accent,
}: {
  k: string;
  v: string;
  accent?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 bg-bg-raised px-4 py-2.5">
      <dt className="text-xs text-text-dim">{k}</dt>
      <dd
        className={`num text-xs ${accent ? "font-medium text-accent" : "text-text"}`}
      >
        {v}
      </dd>
    </div>
  );
}

function Note({ title, body }: { title: string; body: string }) {
  return (
    <div className="bg-bg-raised px-5 py-5">
      <h4 className="text-sm font-medium text-text">{title}</h4>
      <p className="mt-2 text-xs leading-relaxed text-text-dim">{body}</p>
    </div>
  );
}
