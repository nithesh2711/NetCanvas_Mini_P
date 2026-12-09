import { OSI_LAYERS } from "../data/osiLayers";

type Props = {
  selectedLayer?: number | null;
  onSelect?: (layer: number) => void;
  getState?: (layer: number) => "idle" | "active" | "done";
  compact?: boolean;
  label?: string;
};

export default function OsiLayerStack({ selectedLayer = null, onSelect, getState, compact = false, label = "OSI layers" }: Props) {
  return (
    <ol className={`nc-osi-stack${compact ? " nc-osi-stack--compact" : ""}`} aria-label={label}>
      {[...OSI_LAYERS].reverse().map((layer) => {
        const state = getState ? getState(layer.number) : "idle";
        const selected = selectedLayer === layer.number;
        const classes = ["nc-osi-layer", selected ? "is-selected" : "", state === "active" ? "is-active" : "", state === "done" ? "is-done" : ""].filter(Boolean).join(" ");
        return (
          <li key={layer.number}>
            <button type="button" className={classes} style={{ "--layer-color": layer.color } as React.CSSProperties}
              onClick={() => onSelect?.(layer.number)} aria-pressed={selected} aria-current={state === "active" ? "step" : undefined}>
              <span className="nc-osi-layer-num">{layer.number}</span>
              <span className="nc-osi-layer-body"><span className="nc-osi-layer-name">{layer.name}</span>{!compact && <span className="nc-osi-layer-tag">{layer.tagline}</span>}</span>
              <span className="nc-osi-layer-pdu">{layer.pdu}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
