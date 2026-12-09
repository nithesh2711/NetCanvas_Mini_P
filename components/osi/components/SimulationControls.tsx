"use client";

import { SPEED_OPTIONS } from "../hooks/useOsiSimulation";
import type { SimulationStatus } from "../hooks/useOsiSimulation";

type Props = {
  status: SimulationStatus; currentStep: number; totalSteps: number; speed: number;
  onSpeedChange: (speed: number) => void; onStart: () => void; onPause: () => void;
  onResume: () => void; onReset: () => void; onPrev: () => void; onNext: () => void;
};

export default function SimulationControls(props: Props) {
  const { status, currentStep, totalSteps, speed } = props;
  const idle = status === "idle";
  const completed = status === "completed";
  const progress = Math.round(((currentStep + 1) / totalSteps) * 100);
  return (
    <div className="nc-osi-controls" role="group" aria-label="Simulation controls">
      <div className="nc-osi-controls-buttons">
        <button type="button" className="nc-osi-btn" onClick={props.onPrev} disabled={idle}>◀ Previous</button>
        {status === "playing" && <button type="button" className="nc-osi-btn nc-osi-btn--primary" onClick={props.onPause}>❚❚ Pause</button>}
        {status === "paused" && <button type="button" className="nc-osi-btn nc-osi-btn--primary" onClick={props.onResume}>▶ Resume</button>}
        {(idle || completed) && <button type="button" className="nc-osi-btn nc-osi-btn--primary" onClick={props.onStart}>▶ {completed ? "Replay" : "Start"}</button>}
        <button type="button" className="nc-osi-btn" onClick={props.onNext} disabled={completed}>Next ▶</button>
        <button type="button" className="nc-osi-btn nc-osi-btn--ghost" onClick={props.onReset} disabled={idle}>↺ Reset</button>
        <label className="nc-osi-speed">Speed
          <select value={speed} onChange={(event) => props.onSpeedChange(Number(event.target.value))}>
            {SPEED_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
      </div>
      <div className="nc-osi-progress-row">
        <div className="nc-osi-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label="Simulation progress"><span style={{ width: `${progress}%` }} /></div>
        <span className="nc-osi-muted">Step {Math.max(currentStep + 1, 0)} / {totalSteps}</span>
      </div>
    </div>
  );
}
