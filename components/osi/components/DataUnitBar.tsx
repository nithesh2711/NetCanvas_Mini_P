import { getLayer } from "../data/osiLayers";
import { buildDataUnit, textToBinary } from "../data/osiSteps";

type Props = {
  message: string;
  bottom?: number;
  bits?: boolean;
  highlightLayer?: number | null;
  highlightMode?: "add" | "remove";
  compact?: boolean;
};

export default function DataUnitBar({ message, bottom = 8, bits = false, highlightLayer = null, highlightMode = "add", compact = false }: Props) {
  if (bits) return <div className="nc-osi-bits" aria-label="Bit stream"><code>{textToBinary(message, compact ? 2 : 4)}</code><span aria-hidden="true"> …</span></div>;
  const preview = message.length > 14 ? `${message.slice(0, 14)}…` : message;
  return (
    <div className={`nc-osi-unit${compact ? " nc-osi-unit--compact" : ""}`}>
      {buildDataUnit(bottom).map((segment) => {
        if (segment.kind === "payload") return <span key={segment.id} className="nc-osi-chip nc-osi-chip--payload" title="Original data">{compact ? "Data" : `Data “${preview}”`}</span>;
        const layer = getLayer(segment.layer ?? 1);
        const label = segment.kind === "trailer" ? (compact ? "T2" : layer.trailerLabel) : (compact ? layer.shortLabel : layer.headerLabel);
        const highlight = segment.layer === highlightLayer ? (highlightMode === "add" ? "is-adding" : "is-removing") : "";
        return <span key={segment.id} className={`nc-osi-chip ${segment.kind === "trailer" ? "nc-osi-chip--trailer" : ""} ${highlight}`}
          style={{ "--layer-color": layer.color } as React.CSSProperties} title={`Layer ${layer.number} ${segment.kind} (${layer.name})`}>{label}</span>;
      })}
    </div>
  );
}
