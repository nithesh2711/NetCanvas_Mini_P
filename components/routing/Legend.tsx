import { STATE_COLORS } from "../../lib/routing/colors";

export type LegendItem = {
  color: string;
  label: string;
  dashed?: boolean;
};

export const defaultLegend: LegendItem[] = [
  { color: STATE_COLORS.current, label: "Current router" },
  { color: STATE_COLORS.examining, label: "Being examined" },
  { color: STATE_COLORS.final, label: "Finalized / selected" },
  { color: STATE_COLORS.inactive, label: "Unvisited / inactive" },
  { color: STATE_COLORS.rejected, label: "Failed / rejected", dashed: true },
];

export default function Legend({
  items = defaultLegend,
}: {
  items?: LegendItem[];
}) {
  return (
    <ul
      aria-label="Diagram legend"
      className="nc-muted flex flex-wrap gap-x-4 gap-y-1 text-xs"
    >
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          {item.dashed ? (
            <span
              aria-hidden="true"
              className="inline-block h-0 w-4 border-t-2 border-dashed"
              style={{ borderColor: item.color }}
            />
          ) : (
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 rounded-full"
              style={{ backgroundColor: item.color }}
            />
          )}
          {item.label}
        </li>
      ))}
    </ul>
  );
}
