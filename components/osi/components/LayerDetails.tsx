import type { OsiLayer } from "../data/osiLayers";

export default function LayerDetails({ layer }: { layer: OsiLayer }) {
  return (
    <section className="nc-osi-card nc-osi-details" style={{ "--layer-color": layer.color } as React.CSSProperties}>
      <header className="nc-osi-details-head">
        <span className="nc-osi-details-num">{layer.number}</span>
        <div><h2>{layer.name} Layer</h2><p className="nc-osi-muted">{layer.tagline}</p></div>
        <span className="nc-osi-badge">PDU: {layer.pdu}</span>
      </header>
      <div className="nc-osi-block"><h3>Functionality</h3><p>{layer.functionSummary}</p></div>
      <div className="nc-osi-block"><h3>Responsibilities</h3><ul className="nc-osi-list">{layer.responsibilities.map((item) => <li key={item}>{item}</li>)}</ul></div>
      <div className="nc-osi-facts">
        <div><h4>Protocol Data Unit</h4><p>{layer.pdu}</p></div>
        <div><h4>Added at this layer</h4><p>{layer.headerSummary}</p></div>
        <div><h4>Typical devices</h4><p>{layer.devices.join(", ")}</p></div>
      </div>
    </section>
  );
}
