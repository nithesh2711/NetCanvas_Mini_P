"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { OSI_STEPS, TOTAL_STEPS } from "../data/osiSteps";

export const BASE_DELAY_MS = 2600;
export const SPEED_OPTIONS = [
  { label: "0.5×", value: 0.5 },
  { label: "1×", value: 1 },
  { label: "2×", value: 2 },
  { label: "3×", value: 3 },
];

export type SimulationStatus = "idle" | "playing" | "paused" | "completed";

export default function useOsiSimulation() {
  const [currentStep, setCurrentStep] = useState(-1);
  const [status, setStatus] = useState<SimulationStatus>("idle");
  const [speed, setSpeed] = useState(1);
  const last = TOTAL_STEPS - 1;

  const goTo = useCallback((index: number, keepPlaying = false) => {
    const clamped = Math.max(-1, Math.min(index, last));
    setCurrentStep(clamped);
    if (clamped < 0) setStatus("idle");
    else if (clamped === last) setStatus("completed");
    else setStatus(keepPlaying ? "playing" : "paused");
  }, [last]);

  useEffect(() => {
    if (status !== "playing") return undefined;
    const timer = setTimeout(() => goTo(currentStep + 1, true), BASE_DELAY_MS / speed);
    return () => clearTimeout(timer);
  }, [status, currentStep, speed, goTo]);

  const start = useCallback(() => goTo(0, true), [goTo]);
  const reset = useCallback(() => goTo(-1), [goTo]);
  const next = useCallback(() => goTo(currentStep + 1), [goTo, currentStep]);
  const prev = useCallback(() => goTo(currentStep - 1), [goTo, currentStep]);
  const pause = useCallback(() => setStatus((value) => value === "playing" ? "paused" : value), []);
  const resume = useCallback(() => setStatus((value) => value === "paused" ? "playing" : value), []);
  const step = currentStep >= 0 ? OSI_STEPS[currentStep] : null;

  return useMemo(() => ({
    steps: OSI_STEPS, totalSteps: TOTAL_STEPS, currentStep, step, status, speed, setSpeed,
    start, pause, resume, reset, next, prev, goTo,
  }), [currentStep, step, status, speed, start, pause, resume, reset, next, prev, goTo]);
}
