import { getLayer } from "../data/osiLayers";
import { PHASE_LABELS, pduName } from "../data/osiSteps";
import type { OsiStep } from "../data/osiSteps";

export default function StepExplanation({ step, status, message, totalSteps }: { step: OsiStep | null; status: string; message: string; totalSteps: number }) {
  if (!step) return (
    <section className="nc-osi-card nc-osi-explain">
      <h3 className="nc-osi-card-title">How this lab works</h3>
      <p>Your message travels down the sender&apos;s seven layers, across the network as bits, and back up the receiver&apos;s seven layers.</p>
      <ol className="nc-osi-list nc-osi-list--numbered"><li><strong>Encapsulation:</strong> each layer adds a header.</li><li><strong>Transmission:</strong> the frame is sent as bits.</li><li><strong>Decapsulation:</strong> each receiver layer removes its header.</li></ol>
      <p className="nc-osi-muted">Press Start, or use Next to step through manually.</p>
    </section>
  );
  const layer = step.layer ? getLayer(step.layer) : getLayer(1);
  return (
    <section className="nc-osi-card nc-osi-explain" style={{ "--layer-color": layer.color } as React.CSSProperties} aria-live="polite">
      <span className={`nc-osi-phase nc-osi-phase--${step.phase}`}>{PHASE_LABELS[step.phase]}</span>
      <h3 className="nc-osi-card-title">Step {step.index + 1} of {totalSteps}: {step.title}</h3>
      <p>{step.explanation}</p>
      {step.layer === 7 && step.phase === "encapsulation" && <p className="nc-osi-note">Payload: “{message}”</p>}
      <p><strong>What changes:</strong> {step.change}</p>
      <p><strong>PDU:</strong> {pduName(step.input)} → {pduName(step.output)}</p>
      {status === "completed" && <div className="nc-osi-complete" role="status"><strong>✅ Transmission complete!</strong><span>Computer B received “{message}” intact.</span></div>}
    </section>
  );
}
