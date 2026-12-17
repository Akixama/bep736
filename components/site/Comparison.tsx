import { Section } from "./Section";
import { SCHEMES, computeGas, formatGas, getScheme } from "@/lib/gas";

const ecdsaBase = computeGas({
  scheme: getScheme("ecdsa"),
  otherExecutionGas: 0,
});

const rows = SCHEMES.map((scheme) => {
  const g = computeGas({ scheme, otherExecutionGas: 0 });
  return { scheme, g, multiple: g.marginalGas / ecdsaBase.marginalGas };
});

export function Comparison() {
  return (
    <Section
      id="comparison"
      label="Side by side"
      title="What one signature check costs"
      lede="A transaction that checks a signature and does nothing else. Every transaction on BSC pays a flat 21,000 to start, so that is left out here — what is left is the cost of the signature itself, which is the fair thing to compare."
    >
      <div className="overflow-x-auto border border-line">
        <table className="w-full min-w-[46rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line bg-bg-sunken text-left">
              <Th className="w-[22%]">Scheme</Th>
              <Th align="right">Data sent</Th>
              <Th align="right">Check fee</Th>
              <Th align="right">Minimum charge</Th>
              <Th align="right">Cost per signature</Th>
              <Th align="right">vs normal</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ scheme, g, multiple }) => {
              const pq = scheme.postQuantum;
              return (
                <tr
                  key={scheme.id}
                  className="border-b border-line last:border-b-0 bg-bg-raised"
                >
                  <Td>
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          pq ? "bg-accent" : "bg-text-faint"
                        }`}
                        aria-hidden
                      />
                      <span className="font-medium text-text">
                        {scheme.name}
                      </span>
                    </div>
                    <div className="num mt-1 text-xs text-text-faint">
                      {scheme.address}
                    </div>
                  </Td>
                  <Td align="right" mono>
                    {formatGas(scheme.inputBytes)} B
                  </Td>
                  <Td align="right" mono dim>
                    {formatGas(scheme.verifyGas)}
                  </Td>
                  <Td align="right" mono dim>
                    {formatGas(g.floorGas)}
                    {g.floorBinds ? (
                      <span className="ml-2 rounded-sm bg-warn/15 px-1.5 py-0.5 text-[10px] tracking-wide text-warn uppercase">
                        applies
                      </span>
                    ) : null}
                  </Td>
                  <Td align="right" mono>
                    <span
                      className={
                        pq ? "font-medium text-accent" : "text-text"
                      }
                    >
                      {formatGas(g.marginalGas)}
                    </span>
                  </Td>
                  <Td align="right" mono>
                    {multiple < 1.05 ? (
                      <span className="text-text-faint">baseline</span>
                    ) : (
                      <span className="text-warn">
                        {multiple.toFixed(0)}×
                      </span>
                    )}
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-5 max-w-2xl text-sm leading-relaxed text-text-faint">
        <span className="text-warn">Applies</span> means the minimum charge for
        the data came out higher than the normal price, so that is what you pay.
        It happens to both post-quantum schemes. A normal ECDSA signature is far
        too small to trigger it.
      </p>
    </Section>
  );
}

function Th({
  children,
  align = "left",
  className = "",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
  className?: string;
}) {
  return (
    <th
      className={`rule-label px-4 py-3 font-normal ${
        align === "right" ? "text-right" : "text-left"
      } ${className}`}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  align = "left",
  mono,
  dim,
}: {
  children: React.ReactNode;
  align?: "left" | "right";
  mono?: boolean;
  dim?: boolean;
}) {
  return (
    <td
      className={`px-4 py-4 align-top ${align === "right" ? "text-right" : ""} ${
        mono ? "num" : ""
      } ${dim ? "text-text-dim" : "text-text"}`}
    >
      {children}
    </td>
  );
}
