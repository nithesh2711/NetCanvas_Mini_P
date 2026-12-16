"use client";

import { useState } from "react";
import OsiLayerStack from "./OsiLayerStack";
import LayerDetails from "./LayerDetails";
import ProtocolExplanation from "./ProtocolExplanation";
import { getLayer, OSI_MNEMONIC } from "../data/osiLayers";

export default function OsiDashboard({ onNavigate }: { onNavigate?: (tab: "dashboard" | "encapsulation" | "workspace") => void }) {
  const [selected, setSelected] = useState(7);
  const layer = getLayer(selected);
  return (
    <div className="nc-osi-dashboard">
      <aside className="nc-osi-card nc-osi-dashboard-stack">
        <h2 className="nc-osi-card-title">The seven layers</h2>
        <p className="nc-osi-muted">Select a layer to explore its role, protocols and data unit.</p>
        <OsiLayerStack selectedLayer={selected} onSelect={setSelected} />
        <p className="nc-osi-mnemonic"><strong>Remember (7 → 1):</strong> {OSI_MNEMONIC.topDown}<br /><strong>Remember (1 → 7):</strong> {OSI_MNEMONIC.bottomUp}</p>
      </aside>
      <div className="nc-osi-dashboard-main">
        <LayerDetails layer={layer} />
        <ProtocolExplanation key={selected} layer={layer} />
        {onNavigate && <div className="nc-osi-cta">
          <button type="button" className="nc-osi-btn" onClick={() => onNavigate("encapsulation")}>Watch encapsulation →</button>
          <button type="button" className="nc-osi-btn nc-osi-btn--primary" onClick={() => onNavigate("workspace")}>Open interactive workspace →</button>
        </div>}
      </div>
    </div>
  );
}
