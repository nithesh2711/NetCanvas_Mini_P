"use client";

// components/simulator/Workspace.tsx
// The interactive canvas: devices, links, packets. Pure view + input handling;
// all state lives in InteractiveSimulator.
import { useRef, type DragEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import DeviceIcon, { DeviceShape } from "@/components/simulator/DeviceIcon";
import { DEVICE_META } from "@/lib/simulator/devices";
import { buildNet, clampPoint, freePosition } from "@/lib/simulator/graph";
import { WORLD_H, WORLD_W, type DeviceType, type Selection, type SimDevice, type SimLink, type Tool } from "@/lib/simulator/types";
import type { PacketVisual } from "@/components/simulator/useSimulation";

interface Props {
  devices: SimDevice[];
  links: SimLink[];
  selection: Selection;
  tool: Tool;
  armedType: DeviceType | null;
  connectFrom: string | null;
  highlightType: DeviceType | null;
  zoom: number;
  packets: PacketVisual[];
  activeLinkIds: string[];
  trailLinkIds: string[];
  showTrail: boolean;
  currentId: string | null;
  onPlace: (type: DeviceType, x: number, y: number) => void;
  onMove: (id: string, x: number, y: number) => void;
  onActivateDevice: (id: string) => void;
  onSelectLink: (id: string) => void;
  onBackgroundClick: () => void;
  onDeleteDevice: (id: string) => void;
  /** overlays rendered inside the frame (legend top-right, status bar bottom) */
  legend: ReactNode;
  footer: ReactNode;
}

interface DragState {
  id: string;
  offX: number;
  offY: number;
  startX: number;
  startY: number;
  moved: boolean;
}

export default function Workspace(p: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<DragState | null>(null);
  const net = buildNet(p.devices, p.links);
  const byId = net.byId;

  const toWorld = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const w = pt.matrixTransform(m.inverse());
    return { x: w.x, y: w.y };
  };

  // ---------- placement ----------
  const onBackground = (e: PointerEvent | React.MouseEvent) => {
    if (p.armedType) {
      const w = toWorld(e.clientX, e.clientY);
      if (w) p.onPlace(p.armedType, w.x, w.y);
    } else p.onBackgroundClick();
  };

  const onDrop = (e: DragEvent) => {
    const type = e.dataTransfer.getData("text/netcanvas-device") as DeviceType;
    if (!type || !(type in DEVICE_META)) return;
    e.preventDefault();
    const w = toWorld(e.clientX, e.clientY);
    if (w) p.onPlace(type, w.x, w.y);
  };

  const onFrameKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      p.onBackgroundClick(); // cancel placing / connecting and clear the selection
      return;
    }
    if (e.key === "Enter" && p.armedType && e.target === e.currentTarget) {
      e.preventDefault();
      const pos = freePosition(p.devices);
      p.onPlace(p.armedType, pos.x, pos.y);
    }
  };

  // ---------- dragging devices ----------
  const down = (e: PointerEvent<SVGGElement>, d: SimDevice) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const w = toWorld(e.clientX, e.clientY);
    if (!w) return;
    drag.current = { id: d.id, offX: w.x - d.x, offY: w.y - d.y, startX: e.clientX, startY: e.clientY, moved: false };
  };
  const move = (e: PointerEvent<SVGGElement>) => {
    const s = drag.current;
    if (!s) return;
    if (!s.moved && Math.hypot(e.clientX - s.startX, e.clientY - s.startY) < 5) return;
    s.moved = true;
    const w = toWorld(e.clientX, e.clientY);
    if (w) {
      const c = clampPoint(w.x - s.offX, w.y - s.offY);
      p.onMove(s.id, c.x, c.y);
    }
  };
  const up = (e: PointerEvent<SVGGElement>) => {
    const s = drag.current;
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (s && !s.moved) p.onActivateDevice(s.id);
  };

  const deviceKey = (e: KeyboardEvent<SVGGElement>, d: SimDevice) => {
    const step = e.shiftKey ? 40 : 12;
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step],
    };
    if (e.key in delta) {
      e.preventDefault();
      const [dx, dy] = delta[e.key];
      const c = clampPoint(d.x + dx, d.y + dy);
      p.onMove(d.id, c.x, c.y);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      p.onActivateDevice(d.id);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      p.onDeleteDevice(d.id);
    }
  };

  const activeLinks = new Set(p.activeLinkIds);
  const trail = new Set(p.showTrail ? p.trailLinkIds : []);

  return (
    <div className="sim-frame" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      <div
        className="sim-scroll"
        tabIndex={0}
        role="group"
        aria-label="Network workspace. Select a device in the palette, then press Enter to place it. Use arrow keys on a focused device to move it."
        onKeyDown={onFrameKey}
      >
        <svg
          ref={svgRef}
          className={`sim-svg${p.armedType ? " is-placing" : ""}`}
          viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
          style={{ width: `${p.zoom * 100}%` }}
        >
          <defs>
            <pattern id="sim-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.3" className="sim-grid-dot" />
            </pattern>
          </defs>
          <rect className="sim-bg" width={WORLD_W} height={WORLD_H} onClick={onBackground} />
          <rect width={WORLD_W} height={WORLD_H} fill="url(#sim-grid)" pointerEvents="none" />

          {/* links */}
          <g>
            {p.links.map((l) => {
              const a = byId.get(l.a), b = byId.get(l.b);
              if (!a || !b) return null;
              const sel = p.selection?.kind === "link" && p.selection.id === l.id;
              const cls = `sim-link${sel ? " is-selected" : ""}${activeLinks.has(l.id) ? " is-active" : ""}${trail.has(l.id) ? " is-trail" : ""}`;
              return (
                <g key={l.id}>
                  <line className={cls} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
                  <line
                    className="sim-link-hit"
                    x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                    onClick={(e) => { e.stopPropagation(); p.onSelectLink(l.id); }}
                  >
                    <title>{`${a.name} ↔ ${b.name}`}</title>
                  </line>
                </g>
              );
            })}
          </g>

          {/* devices */}
          <g>
            {p.devices.map((d) => {
              const sel = p.selection?.kind === "device" && p.selection.id === d.id;
              const deg = net.deg(d.id);
              const cls = [
                "sim-device",
                sel && "is-selected",
                p.connectFrom === d.id && "is-source",
                p.currentId === d.id && p.packets.length > 0 && "is-processing",
                p.highlightType === d.type && "is-highlight",
                deg === 0 && p.devices.length > 1 && "is-isolated",
              ].filter(Boolean).join(" ");
              return (
                <g
                  key={d.id}
                  transform={`translate(${d.x} ${d.y})`}
                  className={cls}
                  tabIndex={0}
                  role="button"
                  aria-pressed={sel}
                  aria-label={`${DEVICE_META[d.type].label} ${d.name}, ${deg} connection${deg === 1 ? "" : "s"}`}
                  onPointerDown={(e) => down(e, d)}
                  onPointerMove={move}
                  onPointerUp={up}
                  onPointerCancel={up}
                  onKeyDown={(e) => deviceKey(e, d)}
                >
                  <g className="sim-device-body"><DeviceShape type={d.type} /></g>
                  <text className="sim-label" y={46} textAnchor="middle">{d.name}</text>
                </g>
              );
            })}
          </g>

          {/* packets (always drawn inside the world, so they can't leave the workspace) */}
          <g pointerEvents="none">
            {p.packets.map((k) => (
              <g key={k.id} transform={`translate(${k.x} ${k.y}) rotate(${k.angle})`} opacity={k.opacity} className={`sim-packet sim-packet-${k.kind}`}>
                <circle r={11} className="sim-packet-dot" />
                <path d="M-3 -4.5l7 4.5l-7 4.5z" className="sim-packet-arrow" />
              </g>
            ))}
          </g>
        </svg>
      </div>

      {p.devices.length === 0 && (
        <p className="sim-empty-hint">
          <DeviceIcon type="switch" size={30} />
          <span>Choose a device from the palette, then click here to place it.</span>
        </p>
      )}
      <div className="sim-legend-slot">{p.legend}</div>
      {p.footer}
    </div>
  );
}
