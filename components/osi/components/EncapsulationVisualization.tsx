"use client";

import { useState } from "react";
import useOsiSimulation from "../hooks/useOsiSimulation";
import { OSI_LAYERS } from "../data/osiLayers";
import { OSI_STEPS, getLayerState, pduName } from "../data/osiSteps";
import type { OsiStep } from "../data/osiSteps";
import DataUnitBar from "./DataUnitBar";
import DataUnitFlow from "./DataUnitFlow";
import MessageInput from "./MessageInput";
import SimulationControls from "./SimulationControls";
import StepExplanation from "./StepExplanation";

function LadderCell({ state, step, message }: { state: "idle" | "active" | "done"; step: OsiStep; message: string }) {
  if (state === "idle") return <div className="nc-osi-ladder-cell is-idle"><span className="nc-osi-muted">waiting…</span></div>;
  const highlight = step.phase === "encapsulation" && state === "active" ? step.highlightLayer : null;
  return (
    <div className={`nc-osi-ladder-cell${state === "active" ? " is-active" : ""}`}>
      <span className="nc-osi-ladder-pdu">{pduName(step.output)}</span>
      {step.output.type === "bits" ? <DataUnitBar bits compact message={message} /> :
        <DataUnitBar compact message={message} bottom={step.output.bottom} highlightLayer={highlight} highlightMode="add" />}
    </div>
  );
}

export default function EncapsulationVisualization() {
  const [rawMessage, setRawMessage] = useState("Hello, NetCanvas!");
  const message = rawMessage.trim() || "Hello, NetCanvas!";
  const sim = useOsiSimulation();
  return (
    <section className="nc-osi-encap">
      <div className="nc-osi-card">
        <h2 className="nc-osi-card-title">Encapsulation &amp; decapsulation</h2>
        <p className="nc-osi-muted">Watch data gain headers on the sender and lose them on the receiver.</p>
        <MessageInput value={rawMessage} onChange={setRawMessage} disabled={sim.status !== "idle"} id="nc-osi-encap-message" />
        <SimulationControls status={sim.status} currentStep={sim.currentStep} totalSteps={sim.totalSteps} speed={sim.speed}
          onSpeedChange={sim.setSpeed} onStart={sim.start} onPause={sim.pause} onResume={sim.resume}
          onReset={sim.reset} onPrev={sim.prev} onNext={sim.next} />
      </div>
      <div className="nc-osi-card">
        <div className="nc-osi-ladder" role="table" aria-label="Encapsulation and decapsulation by layer">
          <div className="nc-osi-ladder-head" role="row"><span role="columnheader">Computer A · Encapsulation ↓</span><span role="columnheader">Layer</span><span role="columnheader">Computer B · Decapsulation ↑</span></div>
          {[...OSI_LAYERS].reverse().map((layer) => (
            <div className="nc-osi-ladder-row" role="row" key={layer.number} style={{ "--layer-color": layer.color } as React.CSSProperties}>
              <LadderCell state={getLayerState("source", layer.number, sim.currentStep)} step={OSI_STEPS[7 - layer.number]} message={message} />
              <div className="nc-osi-ladder-layer"><span>{layer.number}</span><strong>{layer.name}</strong></div>
              <LadderCell state={getLayerState("destination", layer.number, sim.currentStep)} step={OSI_STEPS[7 + layer.number]} message={message} />
            </div>
          ))}
          <div className={`nc-osi-ladder-wire${sim.currentStep === 7 ? " is-active" : ""}`}>⚡ Bits travelling across the medium</div>
        </div>
      </div>
      <div className="nc-osi-card"><h3 className="nc-osi-card-title">Current step</h3><DataUnitFlow step={sim.step} message={message} /></div>
      <StepExplanation step={sim.step} status={sim.status} message={message} totalSteps={sim.totalSteps} />
    </section>
  );
}
