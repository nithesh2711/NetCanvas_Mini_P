import { getLayer } from "../data/osiLayers";
import { getHeaderSections } from "../data/osiSteps";
import DataUnitBar from "./DataUnitBar";

export default function PacketInspection({ layerNumber, side = "source", message }: { layerNumber: number; side?: "source" | "destination"; message: string }) {
  const layer = getLayer(layerNumber);
  const sections = getHeaderSections(layerNumber, message);
  return (
    <section className="nc-osi-card nc-osi-inspect" style={{ "--layer-color": layer.color } as React.CSSProperties}>
      <header className="nc-osi-inspect-head"><span className="nc-osi-details-num">L{layer.number}</span><div>
        <h3 className="nc-osi-card-title">{layer.name} layer inspection</h3>
        <p className="nc-osi-muted">{side === "source" ? "Computer A (source)" : "Computer B (destination)"} · PDU: {layer.pdu}</p>
      </div></header>
      <p>{layer.functionSummary}</p>
      <h4 className="nc-osi-subtitle">Data unit at this layer</h4>
      {layer.number === 1 ? <DataUnitBar bits message={message} /> : <DataUnitBar message={message} bottom={layer.number} highlightLayer={layer.number} highlightMode="add" />}
      {sections.map((section) => <table className="nc-osi-table" key={section.id}><caption>{section.title}</caption><tbody>
        {section.fields.map((field) => <tr key={field.name}><th scope="row">{field.name}</th><td>{field.value}</td></tr>)}
      </tbody></table>)}
      <p className="nc-osi-footnote">Addresses, ports and sizes are illustrative values for teaching.</p>
    </section>
  );
}
