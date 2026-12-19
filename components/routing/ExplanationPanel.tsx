import type { Explanation } from "../../lib/routing/explain";

function Item({ label, body }: { label: string; body: string }) {
  return (
    <div>
      <dt className="nc-accent-text text-xs font-semibold uppercase tracking-wide">
        {label}
      </dt>
      <dd className="mt-0.5 text-sm leading-relaxed">{body}</dd>
    </div>
  );
}

export default function ExplanationPanel({
  explanation,
  stepLabel,
}: {
  explanation: Explanation;
  stepLabel?: string;
}) {
  return (
    <section
      className="nc-card flex min-w-0 flex-col gap-3 p-4"
      aria-live="polite"
      aria-label="Step explanation"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold">{explanation.title}</h2>
        {stepLabel && <span className="nc-muted text-xs">{stepLabel}</span>}
      </div>
      <dl className="flex flex-col gap-3">
        <Item label="What is happening?" body={explanation.what} />
        <Item label="Why?" body={explanation.why} />
        <Item label="Who is involved?" body={explanation.who} />
        <div>
          <dt className="nc-accent-text text-xs font-semibold uppercase tracking-wide">
            What changed?
          </dt>
          <dd className="mt-0.5">
            {explanation.changes.length ? (
              <ul className="nc-surface-2 max-h-52 space-y-1 overflow-auto break-words rounded-lg p-2 font-mono text-xs">
                {explanation.changes.map((line, index) => (
                  <li key={index}>{line}</li>
                ))}
              </ul>
            ) : (
              <span className="text-sm">Nothing changed.</span>
            )}
          </dd>
        </div>
        <Item label="Result" body={explanation.result} />
      </dl>
    </section>
  );
}
