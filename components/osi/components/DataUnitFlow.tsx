import type { OsiSpec, OsiStep } from "../data/osiSteps";
import { pduName } from "../data/osiSteps";
import DataUnitBar from "./DataUnitBar";

function UnitView({ title, spec, message, highlightLayer, mode }: { title: string; spec: OsiSpec; message: string; highlightLayer?: number | null; mode: "add" | "remove" }) {
  return <div className="nc-osi-flow-box"><div className="nc-osi-flow-title"><span>{title}</span><strong>{pduName(spec)}</strong></div>
    {spec.type === "bits" ? <DataUnitBar bits message={message} /> : <DataUnitBar message={message} bottom={spec.bottom} highlightLayer={highlightLayer} highlightMode={mode} />}
  </div>;
}

export default function DataUnitFlow({ step, message }: { step: OsiStep | null; message: string }) {
  if (!step) return <div className="nc-osi-flow nc-osi-flow--empty">Press <strong>Start</strong> to see how the data unit changes at every layer.</div>;
  const decapsulating = step.phase === "decapsulation";
  return (
    <div className="nc-osi-flow" key={step.id} aria-live="polite">
      <UnitView title={decapsulating ? "Received" : "Input"} spec={step.input} message={message} highlightLayer={decapsulating ? step.highlightLayer : null} mode="remove" />
      <span className="nc-osi-flow-arrow" aria-hidden="true">➜</span>
      <UnitView title="Output" spec={step.output} message={message} highlightLayer={step.phase === "encapsulation" ? step.highlightLayer : null} mode="add" />
    </div>
  );
}
