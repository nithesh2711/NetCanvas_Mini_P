// components/simulator/DeviceIcon.tsx
// One drawing per device type, reused by the workspace, palette, legend and summary.
import { isEnd } from "@/lib/simulator/devices";
import type { DeviceType } from "@/lib/simulator/types";

function Glyph({ type }: { type: DeviceType }) {
  switch (type) {
    case "pc":
      return (
        <>
          <rect x={-12} y={-13} width={24} height={16} rx={2} />
          <path d="M-6 11h12M0 3v8" />
        </>
      );
    case "laptop":
      return (
        <>
          <rect x={-11} y={-12} width={22} height={15} rx={2} />
          <path d="M-16 9h32" />
        </>
      );
    case "server":
      return (
        <>
          <rect x={-12} y={-15} width={24} height={9} rx={2} />
          <rect x={-12} y={-4} width={24} height={9} rx={2} />
          <rect x={-12} y={7} width={24} height={9} rx={2} />
          <path d="M5 -10.5h4M5 0.5h4M5 11.5h4" />
        </>
      );
    case "switch":
      return <path d="M-14 -6h24m-7 -6l7 6l-7 6M14 8h-24m7 -6l-7 6l7 6" />;
    case "router":
      return (
        <>
          <circle r={12} />
          <path d="M0 -7v14M-7 0h14M-3 -4l3 -3l3 3M-3 4l3 3l3 -3" />
        </>
      );
    case "hub":
      return (
        <>
          <circle r={3.2} className="solid" />
          <path d="M0 -5v-9M0 5v9M-5 0h-9M5 0h9" />
          <circle cx={0} cy={-15} r={1.6} className="solid" />
          <circle cx={0} cy={15} r={1.6} className="solid" />
          <circle cx={-15} cy={0} r={1.6} className="solid" />
          <circle cx={15} cy={0} r={1.6} className="solid" />
        </>
      );
  }
}

/** SVG contents, centred on (0,0). Used inside the workspace <svg>. */
export function DeviceShape({ type }: { type: DeviceType }) {
  const end = isEnd(type);
  return (
    <>
      {end ? (
        <circle className="dev-end" r={28} />
      ) : (
        <rect className="dev-infra" x={-30} y={-25} width={60} height={50} rx={9} />
      )}
      <g className={`dev-glyph ${end ? "dev-glyph-end" : "dev-glyph-infra"}`}>
        <Glyph type={type} />
      </g>
    </>
  );
}

/** Stand-alone icon for HTML UI (palette, legend, summary). */
export default function DeviceIcon({ type, size = 36 }: { type: DeviceType; size?: number }) {
  return (
    <svg
      className="sim-device-icon"
      viewBox="-32 -28 64 56"
      width={(size * 64) / 56}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <DeviceShape type={type} />
    </svg>
  );
}
