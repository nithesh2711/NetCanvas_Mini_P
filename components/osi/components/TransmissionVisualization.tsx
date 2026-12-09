import { BASE_DELAY_MS } from "../hooks/useOsiSimulation";
import { getLayer } from "../data/osiLayers";
import { getBytes, pduName, unitSize } from "../data/osiSteps";
import type { OsiStep } from "../data/osiSteps";

export default function TransmissionVisualization({ step, message, speed }: { step: OsiStep | null; message: string; speed: number }) {
  const phase = step?.phase ?? "idle";
  let position = "source";
  if (phase === "transmission") position = "travelling";
  else if (phase === "decapsulation") position = "destination";
  const bytes = getBytes(message).length;
  let label = "Data";
  let sizeText = `${bytes} bytes`;
  if (step) {
    label = pduName(step.output);
    sizeText = step.output.type === "bits" ? `${unitSize(bytes, 2) * 8} bits` : `${unitSize(bytes, step.output.bottom)} bytes`;
  }
  const color = step?.layer ? getLayer(step.layer).color : getLayer(1).color;
  const travelMs = Math.round((BASE_DELAY_MS / speed) * 0.85);
  let status = "Waiting to send";
  if (phase === "encapsulation") status = `Computer A is encapsulating (Layer ${step?.layer})`;
  if (phase === "transmission") status = "Bits are travelling across the medium";
  if (phase === "decapsulation") status = `Computer B is decapsulating (Layer ${step?.layer})`;
  return (
    <div className="nc-osi-transmission">
      <div className="nc-osi-lane" style={{ "--nc-osi-travel-ms": `${travelMs}ms` } as React.CSSProperties}>
        <span className="nc-osi-lane-end nc-osi-lane-end--a">A</span><span className="nc-osi-lane-end nc-osi-lane-end--b">B</span>
        <div className={`nc-osi-wire${phase === "transmission" ? " is-active" : ""}`} />
        <div className={`nc-osi-carrier nc-osi-carrier--${position}`} style={{ "--layer-color": color } as React.CSSProperties}><strong>{label}</strong><span>{sizeText}</span></div>
      </div>
      <p className="nc-osi-lane-status" aria-live="polite">{status}</p>
    </div>
  );
}
