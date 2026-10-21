"use client";

// components/simulator/GuidePanel.tsx
import { GUIDES, type Guide, type GuideId, type StepStatus } from "@/lib/simulator/guides";
import type { TopologyResult } from "@/lib/simulator/topology";

// ------------------------------------------------------------------ bottom-of-workspace status
export function TopologyStatusBar({ result }: { result: TopologyResult }) {
  const isEmpty = result.kind === "empty";
  const tone = result.kind === "incomplete" ? "warn" : result.kind === "custom" ? "custom" : isEmpty ? "idle" : "ok";
  return (
    <div className={`sim-topo sim-topo-${tone}`} role="status" aria-live="polite">
      {isEmpty ? (
        <p>{result.summary}</p>
      ) : (
        <>
          <p>
            <strong>Topology Identified: {result.label}</strong>
            {result.also.length > 0 && <span> (also a {result.also.join(", ")} topology)</span>}
          </p>
          <p className="sim-topo-why">{result.summary}</p>
          {result.details.length > 0 && (
            <details>
              <summary>Why / what to do</summary>
              <ul>{result.details.map((d, i) => <li key={i}>{d}</li>)}</ul>
            </details>
          )}
        </>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ guided topology
interface GuideProps {
  guide: Guide | null;
  statuses: StepStatus[];
  activeIndex: number;
  showHint: boolean;
  onChoose: (id: GuideId) => void;
  onGo: (index: number) => void;
  onToggleHint: () => void;
  onExit: () => void;
}

export function GuidePanel(g: GuideProps) {
  if (!g.guide) {
    return (
      <div>
        <p className="sim-muted">Optional: pick a topology and the simulator will walk you through building it.</p>
        <div className="sim-chip-row" role="group" aria-label="Choose a topology to build">
          {GUIDES.map((x) => (
            <button key={x.id} type="button" className="sim-chip" onClick={() => g.onChoose(x.id)}>{x.name}</button>
          ))}
        </div>
      </div>
    );
  }
  const step = g.guide.steps[g.activeIndex];
  const status = g.statuses[g.activeIndex];
  const allDone = g.statuses.every((s) => s.done);
  return (
    <div className="sim-guide">
      <div className="sim-guide-head">
        <strong>{g.guide.name} topology</strong>
        <span className="sim-muted">Step {g.activeIndex + 1} of {g.guide.steps.length}</span>
      </div>
      <p className="sim-muted">{g.guide.intro}</p>

      <ol className="sim-steps">
        {g.guide.steps.map((s, i) => (
          <li key={s.title} className={`${i === g.activeIndex ? "is-current" : ""}${g.statuses[i].done ? " is-done" : ""}`}>
            <button type="button" onClick={() => g.onGo(i)} aria-current={i === g.activeIndex ? "step" : undefined}>
              <span className="sim-step-mark" aria-hidden="true">{g.statuses[i].done ? "✓" : i + 1}</span>
              <span>{s.title}</span>
              <span className="sim-visually-hidden">{g.statuses[i].done ? " (done)" : " (not done)"}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="sim-step-body">
        <p><strong>{step.title}.</strong> {step.instruction}</p>
        {status.done && <p className="sim-ok">This step is complete.</p>}
        {!status.done && status.problems.length > 0 && (
          <ul className="sim-problems">{status.problems.map((p, i) => <li key={i}>{p}</li>)}</ul>
        )}
        {g.showHint && <p className="sim-hint">Hint: {step.hint}</p>}
        {allDone && <p className="sim-ok">Well done! Your network matches a {g.guide.name} topology.</p>}
      </div>

      <div className="sim-row">
        <button type="button" className="nc-btn-outline" onClick={() => g.onGo(g.activeIndex - 1)} disabled={g.activeIndex === 0}>Previous Step</button>
        <button type="button" className="nc-btn-outline" onClick={() => g.onGo(g.activeIndex + 1)} disabled={g.activeIndex === g.guide.steps.length - 1}>Next Step</button>
        <button type="button" className="nc-btn-outline" onClick={g.onToggleHint} aria-pressed={g.showHint}>{g.showHint ? "Hide Hint" : "Show Hint"}</button>
        <button type="button" className="nc-btn-outline" onClick={g.onExit}>Exit Guide</button>
      </div>
    </div>
  );
}
