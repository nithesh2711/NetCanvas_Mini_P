import type { ReactNode } from "react";

export default function FormulaCard({
  title,
  formula,
  symbols,
  example,
}: {
  title: string;
  formula: ReactNode;
  symbols: { symbol: ReactNode; meaning: string }[];
  example?: string;
}) {
  return (
    <section className="nc-card flex flex-col gap-3 p-4" aria-label={title}>
      <h2 className="font-bold">{title}</h2>
      <p className="nc-surface-2 overflow-x-auto rounded-lg px-3 py-2 text-center font-mono text-base">
        {formula}
      </p>
      <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
        {symbols.map((item, index) => (
          <div key={index} className="contents">
            <dt className="font-mono font-semibold">{item.symbol}</dt>
            <dd className="nc-muted">{item.meaning}</dd>
          </div>
        ))}
      </dl>
      {example && (
        <p className="nc-accent-soft rounded-lg px-3 py-2 text-sm">
          <b>Example from this step: </b>
          <span className="break-words font-mono text-xs">{example}</span>
        </p>
      )}
    </section>
  );
}
