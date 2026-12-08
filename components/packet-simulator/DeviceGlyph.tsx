"use client";

// Device shapes follow the Network Topology legend:
// infrastructure = rounded rectangle, end devices = circle.
import { isEnd } from "@/lib/simulator/devices";
import type { DeviceType } from "@/lib/packet-simulator/types";

function Glyph({ type }: { type: DeviceType }) {
  switch (type) {
    case "pc":
      return (
        <g>
          <rect x={-8} y={-8} width={16} height={11} rx={2} />
          <path d="M0 3v5M-5 8h10" />
        </g>
      );
    case "laptop":
      return (
        <g>
          <rect x={-7} y={-8} width={14} height={10} rx={1.5} />
          <path d="M-10 6h20l-2 3h-16z" />
        </g>
      );
    case "server":
      return (
        <g>
          <rect x={-8} y={-9} width={16} height={5} rx={1} />
          <rect x={-8} y={-2.5} width={16} height={5} rx={1} />
          <rect x={-8} y={4} width={16} height={5} rx={1} />
          <path d="M-5 -6.5h.01M-5 0h.01M-5 6.5h.01" />
        </g>
      );
    case "switch":
      return <path d="M-9 -3h16M4 -7l4 4-4 4M9 4H-7M-4 0l-4 4 4 4" />;
    case "router":
      return (
        <g>
          <circle r={3} />
          <path d="M0 -4v-5M0 4v5M-4 0h-5M4 0h5M-2 -7l2-2 2 2M-2 7l2 2 2-2" />
        </g>
      );
    case "hub":
      return (
        <g>
          <path d="M-9 0h18M0 -9v18M-6.5 -6.5l13 13M6.5 -6.5l-13 13" />
          <circle r={2} />
        </g>
      );
    default:
      return null;
  }
}

/** Shape + glyph centred on (0,0). Used inside the workspace SVG. */
export function DeviceNodeArt({ type }: { type: DeviceType }) {
  const end = isEnd(type);
  return (
    <g>
      {end ? (
        <circle r={25} fill="var(--nc-surface)" stroke="var(--nc-accent)" strokeWidth={2} />
      ) : (
        <rect
          x={-29}
          y={-22}
          width={58}
          height={44}
          rx={9}
          fill="var(--nc-surface)"
          stroke="var(--nc-accent)"
          strokeWidth={2}
        />
      )}
      <g
        transform="scale(1.35)"
        style={{ color: "var(--nc-accent)" }}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Glyph type={type} />
      </g>
    </g>
  );
}

/** Small standalone icon for the palette. */
export function DeviceMiniIcon({ type }: { type: DeviceType }) {
  return (
    <svg viewBox="-32 -28 64 56" className="h-6 w-8" aria-hidden="true">
      <DeviceNodeArt type={type} />
    </svg>
  );
}