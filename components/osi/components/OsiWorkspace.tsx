"use client";

import { useState } from "react";
import useOsiSimulation from "../hooks/useOsiSimulation";
import { getLayerState } from "../data/osiSteps";
import OsiLayerStack from "./OsiLayerStack";
import TransmissionVisualization from "./TransmissionVisualization";
import DataUnitFlow from "./DataUnitFlow";
import PacketInspection from "./PacketInspection";
import StepExplanation from "./StepExplanation";
import SimulationControls from "./SimulationControls";
import MessageInput from "./MessageInput";

export default function OsiWorkspace() {
  const [rawMessage, setRawMessage] = useState("Hello, NetCanvas!");
  const message = rawMessage.trim() || "Hello, NetCanvas!";
  const sim = useOsiSimulation();
  const [manual, setManual] = useState<{ side: "source" | "destination"; layer: number; step: number } | null>(null);
  const activeManual = manual?.step === sim.currentStep ? manual : null;
  const autoSide = sim.step?.side === "destination" ? "destination" : "source";
  const autoLayer = sim.step?.layer ?? 7;
  const inspectSide = activeManual?.side ?? autoSide;
  const inspectLayer = activeManual?.layer ?? autoLayer;
  return (
    <section className="nc-osi-workspace">
      <div className="nc-osi-card">
        <h2 className="nc-osi-card-title">Interactive OSI workspace</h2>
        <p className="nc-osi-muted">Send a custom message and click the layers on either computer to inspect headers and trailers.</p>
        <MessageInput value={rawMessage} onChange={setRawMessage} disabled={sim.status !== "idle"} id="nc-osi-ws-message" />
        <SimulationControls status={sim.status} currentStep={sim.currentStep} totalSteps={sim.totalSteps} speed={sim.speed}
          onSpeedChange={sim.setSpeed} onStart={sim.start} onPause={sim.pause} onResume={sim.resume}
          onReset={sim.reset} onPrev={sim.prev} onNext={sim.next} />
      </div>
      <div className="nc-osi-workspace-grid">
        <div className="nc-osi-card nc-osi-workspace-col">
          <h3 className="nc-osi-device-title">Computer A <small>Source · 192.168.1.10</small></h3>
          <OsiLayerStack compact label="Source computer layers" selectedLayer={inspectSide === "source" ? inspectLayer : null}
            onSelect={(layer) => setManual({ side: "source", layer, step: sim.currentStep })}
            getState={(layer) => getLayerState("source", layer, sim.currentStep)} />
        </div>
        <div className="nc-osi-card nc-osi-workspace-center">
          <h3 className="nc-osi-device-title">Network link</h3>
          <TransmissionVisualization step={sim.step} message={message} speed={sim.speed} />
          <DataUnitFlow step={sim.step} message={message} />
        </div>
        <div className="nc-osi-card nc-osi-workspace-col">
          <h3 className="nc-osi-device-title">Computer B <small>Destination · 192.168.1.20</small></h3>
          <OsiLayerStack compact label="Destination computer layers" selectedLayer={inspectSide === "destination" ? inspectLayer : null}
            onSelect={(layer) => setManual({ side: "destination", layer, step: sim.currentStep })}
            getState={(layer) => getLayerState("destination", layer, sim.currentStep)} />
        </div>
      </div>
      <div className="nc-osi-workspace-bottom">
        <StepExplanation step={sim.step} status={sim.status} message={message} totalSteps={sim.totalSteps} />
        <PacketInspection layerNumber={inspectLayer} side={inspectSide} message={message} />
      </div>
    </section>
  );
}
