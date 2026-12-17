import { DrawRule, Reveal } from "@/components/motion/Reveal";

export function Section({
  id,
  label,
  title,
  lede,
  children,
  bordered = true,
}: {
  id?: string;
  label: string;
  title: string;
  lede?: string;
  children: React.ReactNode;
  bordered?: boolean;
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-16 ${bordered ? "border-b border-line" : ""}`}
    >
      <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-24">
        <Reveal>
          <div className="rule-label flex items-center gap-3">
            <DrawRule />
            {label}
          </div>
        </Reveal>

        <Reveal delay={0.06}>
          <h2 className="mt-5 max-w-3xl text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
            {title}
          </h2>
        </Reveal>

        {lede ? (
          <Reveal delay={0.12}>
            <p className="mt-4 max-w-2xl leading-relaxed text-text-dim text-pretty">
              {lede}
            </p>
          </Reveal>
        ) : null}

        <Reveal delay={0.18} className="mt-10">
          {children}
        </Reveal>
      </div>
    </section>
  );
}
