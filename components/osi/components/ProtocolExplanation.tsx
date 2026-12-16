"use client";

import { useState } from "react";
import type { OsiLayer } from "../data/osiLayers";

export default function ProtocolExplanation({ layer }: { layer: OsiLayer }) {
  const [activeName, setActiveName] = useState(layer.protocols[0].name);
  const active = layer.protocols.find((protocol) => protocol.name === activeName) ?? layer.protocols[0];
  return (
    <section className="nc-osi-card" style={{ "--layer-color": layer.color } as React.CSSProperties}>
      <h3 className="nc-osi-card-title">Protocols at Layer {layer.number}</h3>
      <div className="nc-osi-chip-row" role="tablist" aria-label={`${layer.name} layer protocols`}>
        {layer.protocols.map((protocol) => (
          <button key={protocol.name} type="button" role="tab" aria-selected={protocol.name === active.name}
            className={`nc-osi-pill${protocol.name === active.name ? " is-active" : ""}`} onClick={() => setActiveName(protocol.name)}>
            {protocol.name}
          </button>
        ))}
      </div>
      <div className="nc-osi-protocol" role="tabpanel">
        <h4>{active.name} <span className="nc-osi-muted">— {active.fullName}</span></h4>
        <p>{active.description}</p>
        {active.port && <p className="nc-osi-kv"><span>Port(s)</span><code>{active.port}</code></p>}
      </div>
    </section>
  );
}
