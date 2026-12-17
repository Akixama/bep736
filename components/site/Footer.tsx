const SOURCES = [
  {
    label: "BEP-736",
    desc: "Post-Quantum Signature Verification Precompiles — addresses, sizes, gas",
    href: "https://github.com/bnb-chain/BEPs/blob/master/BEPs/BEP-736.md",
  },
  {
    label: "BEP-496",
    desc: "EIP-7623 calldata pricing on BSC — status: Enabled",
    href: "https://github.com/bnb-chain/BEPs/blob/master/BEPs/BEP-496.md",
  },
  {
    label: "FIPS 204",
    desc: "ML-DSA — key and signature encodings",
    href: "https://csrc.nist.gov/pubs/fips/204/final",
  },
  {
    label: "FIPS 205",
    desc: "SLH-DSA — key and signature encodings",
    href: "https://csrc.nist.gov/pubs/fips/205/final",
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-bg-sunken">
      <div className="mx-auto w-full max-w-5xl px-6 py-14">
        <div className="border border-warn/25 bg-warn/5 px-5 py-4">
          <div className="rule-label text-warn">Status</div>
          <p className="mt-2 text-sm leading-relaxed text-text-dim">
            BEP-736 is a <strong className="text-text">draft</strong>. Every
            number here is calculated from the published specifications, not
            measured on-chain. Chapel testnet activates{" "}
            <strong className="text-text">21 December, 06:30 UTC</strong> — the
            figures will be checked against it and this page updated with
            whatever the chain actually reports.
          </p>
        </div>

        <div className="mt-10">
          <div className="rule-label">Sources</div>
          <ul className="mt-4 grid gap-px border border-line bg-line sm:grid-cols-2">
            {SOURCES.map((s) => (
              <li key={s.label} className="bg-bg-raised">
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block px-4 py-4 transition-colors hover:bg-bg"
                >
                  <span className="num text-sm text-accent group-hover:underline">
                    {s.label}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-text-dim">
                    {s.desc}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-10 text-xs leading-relaxed text-text-faint">
          Not affiliated with BNB Chain. Components from{" "}
          <a
            href="https://reactbits.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-text-dim"
          >
            React Bits
          </a>{" "}
          and{" "}
          <a
            href="https://magicui.design"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-text-dim"
          >
            Magic UI
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
