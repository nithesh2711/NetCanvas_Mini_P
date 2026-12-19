"use client";

import { useCallback, useEffect, useState } from "react";

export const SPEEDS = [0.5, 1, 1.5, 2, 3];

export function useStepper(total: number, ms = 1200) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const stepCount = Math.max(total, 1);
  const delay = Math.round(ms / speed);

  useEffect(() => {
    if (!playing || index >= stepCount - 1) return;
    const timer = setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 >= stepCount - 1) setPlaying(false);
    }, delay);
    return () => clearTimeout(timer);
  }, [playing, index, stepCount, delay]);

  const start = useCallback(() => {
    if (index < stepCount - 1) {
      setStarted(true);
      setPlaying(true);
    }
  }, [index, stepCount]);
  const pause = useCallback(() => setPlaying(false), []);
  const resume = start;
  const next = useCallback(() => {
    setPlaying(false);
    setStarted(true);
    setIndex((value) => Math.min(value + 1, stepCount - 1));
  }, [stepCount]);
  const prev = useCallback(() => {
    setPlaying(false);
    setStarted(true);
    setIndex((value) => Math.max(value - 1, 0));
  }, []);
  const reset = useCallback(() => {
    setPlaying(false);
    setStarted(false);
    setIndex(0);
  }, []);

  const i = Math.min(index, stepCount - 1);

  return {
    i,
    playing,
    started,
    start,
    pause,
    resume,
    next,
    prev,
    reset,
    speed,
    setSpeed,
    delay,
    done: i >= stepCount - 1,
  };
}

type StepperState = ReturnType<typeof useStepper>;

export default function Controls({
  s,
  total,
}: {
  s: StepperState;
  total: number;
}) {
  const atStart = s.i === 0;
  const atEnd = s.i >= total - 1;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {s.playing ? (
          <button type="button" className="nc-btn" onClick={s.pause}>
            Pause
          </button>
        ) : (
          <button
            type="button"
            className="nc-btn"
            onClick={s.started ? s.resume : s.start}
            disabled={atEnd}
          >
            {s.started ? "Resume" : "Play"}
          </button>
        )}
        <button
          type="button"
          className="nc-btn-outline"
          onClick={s.prev}
          disabled={atStart}
        >
          Previous
        </button>
        <button
          type="button"
          className="nc-btn-outline"
          onClick={s.next}
          disabled={atEnd}
        >
          Next
        </button>
        <button
          type="button"
          className="nc-btn-outline"
          onClick={s.reset}
          disabled={atStart && !s.started && !s.playing}
        >
          Reset
        </button>
        <label className="nc-muted flex items-center gap-2 text-sm">
          Speed
          <select
            className="nc-surface nc-text rounded-lg border nc-border px-2 py-1.5 text-sm"
            value={s.speed}
            onChange={(event) => s.setSpeed(Number(event.target.value))}
            aria-label="Simulation speed"
          >
            {SPEEDS.map((value) => (
              <option key={value} value={value}>
                {value}×
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex items-center gap-3">
        <div
          className="nc-surface-2 h-1.5 flex-1 overflow-hidden rounded-full"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={s.i + 1}
          aria-label="Simulation progress"
        >
          <div
            className="h-full rounded-full"
            style={{
              width: `${((s.i + 1) / Math.max(total, 1)) * 100}%`,
              background: atEnd ? "#16a34a" : "var(--nc-accent)",
            }}
          />
        </div>
        <span className="nc-muted whitespace-nowrap text-sm" aria-live="polite">
          Step {s.i + 1} / {total}
          {s.done && total > 1 ? " · complete" : ""}
        </span>
      </div>
    </div>
  );
}
