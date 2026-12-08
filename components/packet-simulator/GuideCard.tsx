"use client";

import { GUIDE_STEPS } from "@/lib/packet-simulator/guide";
import { btn, cx } from "./ui";

export default function GuideCard({
  index,
  onIndex,
  onClose,
}: {
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const step = GUIDE_STEPS[index];
  return (
    <aside
      aria-label="How packets travel"
      className="absolute right-2 top-2 z-10 flex max-h-[calc(100%-1rem)] w-[min(20rem,80%)] flex-col rounded-xl border border-[var(--nc-accent)] bg-[var(--nc-surface)] p-2 shadow-lg"
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <h2 className="text-xs font-bold text-[var(--nc-accent)]">How Packets Travel</h2>
        <button type="button" onClick={onClose} className="nc-focus rounded px-1 text-sm text-[var(--nc-muted)]" aria-label="Close guide">
          ✕
        </button>
      </div>

      <ol className="mb-1.5 flex gap-1" aria-label="Guide steps">
        {GUIDE_STEPS.map((s, i) => (
          <li key={s.title} className="flex-1">
            <button
              type="button"
              onClick={() => onIndex(i)}
              aria-label={s.title}
              aria-current={i === index ? "step" : undefined}
              className={cx(
                "h-1.5 w-full rounded-full",
                i === index ? "bg-[var(--nc-accent)]" : i < index ? "bg-[var(--nc-accent)]/40" : "bg-[var(--nc-border)]",
              )}
            />
          </li>
        ))}
      </ol>

      <div className="min-h-0 overflow-y-auto text-xs" aria-live="polite">
        <h3 className="mb-0.5 text-sm font-bold">{step.title}</h3>
        <p className="mb-1">{step.simple}</p>
        <p className="text-[var(--nc-muted)]">
          <strong>Technical: </strong>
          {step.technical}
        </p>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={btn}
          disabled={index === 0}
          onClick={() => onIndex(index - 1)}
        >
          ← Back
        </button>
        <button
          type="button"
          className={btn}
          disabled={index === GUIDE_STEPS.length - 1}
          onClick={() => onIndex(index + 1)}
        >
          Next →
        </button>
      </div>
    </aside>
  );
}