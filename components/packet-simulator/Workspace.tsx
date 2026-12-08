"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent as RPE } from "react";
import { DEVICE_META, isEnd } from "@/lib/simulator/devices";
import type { Snapshot } from "@/lib/packet-simulator/snapshot";
import type {
  PsDevice,
  PsLink,
  Selection,
  Tool,
  TransmissionMode,
  ViewCmd,
} from "@/lib/packet-simulator/types";
import { DeviceNodeArt } from "./DeviceGlyph";

interface Props {
  devices: PsDevice[];
  links: PsLink[];
  selected: Selection | null;
  tool: Tool;
  connectFrom: string | null;
  snapshot: Snapshot | null;
  sourceId: string;
  destId: string;
  isStarting?: boolean;
  mode: TransmissionMode;
  bandwidth: number | null;
  cmd: ViewCmd | null;
  notice: string | null;
  onSelect: (s: Selection | null) => void;
  onMoveDevice: (id: string, x: number, y: number) => void;
  onPlace: (type: PsDevice["type"], x: number, y: number) => void;
  onConnectClick: (id: string) => void;
  onCancelConnect: () => void;
  onDeleteSelected: () => void;
  onEscape: () => void;
}

type Drag =
  | { type: "device"; id: string; ox: number; oy: number }
  | { type: "pan"; sx: number; sy: number; tx: number; ty: number }
  | null;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const GREEN = "#22c55e";
const RED = "#ef4444";
const AMBER = "#f59e0b";

export default function Workspace(props: Props) {
  const {
    devices,
    links,
    selected,
    tool,
    connectFrom,
    snapshot,
    sourceId,
    destId,
    isStarting = false,
    mode,
    bandwidth,
    cmd,
    notice,
  } = props;

  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<Drag>(null);
  const [size, setSize] = useState({ w: 800, h: 500 });
  const [view, setView] = useState({ tx: 0, ty: 0, s: 1 });
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Zoom / fit commands from the control panel
  useEffect(() => {
    if (!cmd) return;
    setView((v) => {
      if (cmd.type === "fit") {
        if (!devices.length) return { tx: 0, ty: 0, s: 1 };
        const xs = devices.map((d) => d.x);
        const ys = devices.map((d) => d.y);
        const minX = Math.min(...xs) - 80;
        const maxX = Math.max(...xs) + 80;
        const minY = Math.min(...ys) - 80;
        const maxY = Math.max(...ys) + 90;
        const s = clamp(Math.min(size.w / (maxX - minX), size.h / (maxY - minY)), 0.3, 1.6);
        return {
          s,
          tx: size.w / 2 - ((minX + maxX) / 2) * s,
          ty: size.h / 2 - ((minY + maxY) / 2) * s,
        };
      }
      const f = cmd.type === "in" ? 1.2 : 1 / 1.2;
      const s = clamp(v.s * f, 0.3, 2.5);
      const cx = size.w / 2;
      const cy = size.h / 2;
      const wx = (cx - v.tx) / v.s;
      const wy = (cy - v.ty) / v.s;
      return { s, tx: cx - wx * s, ty: cy - wy * s };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cmd]);

  const devMap = useMemo(() => new Map(devices.map((d) => [d.id, d] as const)), [devices]);

  const toWorld = (e: { clientX: number; clientY: number }) => {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left - view.tx) / view.s, y: (e.clientY - r.top - view.ty) / view.s };
  };

  const onPointerDown = (e: RPE<SVGSVGElement>) => {
    if (e.button !== 0) return;
    const el = e.target as Element;
    const devEl = el.closest("[data-device-id]");
    const linkEl = el.closest("[data-link-id]");
    const w = toWorld(e);
    svgRef.current?.setPointerCapture(e.pointerId);
    wrapRef.current?.focus();

    if (devEl) {
      const id = devEl.getAttribute("data-device-id")!;
      if (tool.kind === "connect") {
        props.onConnectClick(id);
        return;
      }
      props.onSelect({ kind: "device", id });
      const d = devMap.get(id);
      if (d) drag.current = { type: "device", id, ox: w.x - d.x, oy: w.y - d.y };
      return;
    }
    if (linkEl) {
      props.onSelect({ kind: "link", id: linkEl.getAttribute("data-link-id")! });
      return;
    }
    if (tool.kind === "place") {
      props.onPlace(tool.type, w.x, w.y);
      return;
    }
    if (tool.kind === "connect") props.onCancelConnect();
    props.onSelect(null);
    drag.current = { type: "pan", sx: e.clientX, sy: e.clientY, tx: view.tx, ty: view.ty };
  };

  const onPointerMove = (e: RPE<SVGSVGElement>) => {
    const d = drag.current;
    if (d?.type === "device") {
      const w = toWorld(e);
      props.onMoveDevice(d.id, w.x - d.ox, w.y - d.oy);
    } else if (d?.type === "pan") {
      const dx = e.clientX - d.sx;
      const dy = e.clientY - d.sy;
      setView((v) => ({ ...v, tx: d.tx + dx, ty: d.ty + dy }));
    }
    if (connectFrom) setPointer(toWorld(e));
  };

  const onPointerUp = (e: RPE<SVGSVGElement>) => {
    drag.current = null;
    try {
      svgRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
  };

  const hint = (() => {
    if (tool.kind === "place")
      return `Click the workspace to place a ${DEVICE_META[tool.type].label}. Press Esc to stop.`;
    if (tool.kind === "connect")
      return connectFrom
        ? "Click a second device to create the link. Esc cancels."
        : "Click a device, then another device, to connect them.";
    if (!devices.length) return "Pick a device from the palette to begin.";
    return "Drag devices to move them. Click a device or link to select it.";
  })();

  const cursor =
    tool.kind === "place" ? "copy" : tool.kind === "connect" ? "crosshair" : "default";

  return (
    <div
      ref={wrapRef}
      tabIndex={0}
      role="application"
      aria-label="Network workspace"
      onKeyDown={(e) => {
        if (e.key === "Delete" || e.key === "Backspace") {
          e.preventDefault();
          props.onDeleteSelected();
        } else if (e.key === "Escape") props.onEscape();
      }}
      className="relative h-full w-full overflow-hidden bg-[var(--nc-bg)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--nc-ring)]"
    >
      <svg
        ref={svgRef}
        className="h-full w-full touch-none select-none"
        style={{ cursor }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <defs>
          <pattern
            id="ps-grid"
            width={24 * view.s}
            height={24 * view.s}
            patternUnits="userSpaceOnUse"
            x={view.tx}
            y={view.ty}
          >
            <circle cx={1} cy={1} r={1} fill="var(--nc-border)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ps-grid)" />

        <g transform={`translate(${view.tx} ${view.ty}) scale(${view.s})`}>
          {/* links */}
          {links.map((l) => {
            const a = devMap.get(l.a);
            const b = devMap.get(l.b);
            if (!a || !b) return null;
            const sel = selected?.kind === "link" && selected.id === l.id;
            const bw = l.bandwidthMbps ?? bandwidth;
            const override = l.bandwidthMbps !== undefined;
            return (
              <g key={l.id} data-link-id={l.id} style={{ cursor: "pointer" }}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="transparent" strokeWidth={18} />
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={sel ? "var(--nc-accent)" : "var(--nc-muted)"}
                  strokeOpacity={sel ? 1 : 0.55}
                  strokeWidth={sel ? 4 : 2.5}
                  strokeLinecap="round"
                />
                {bw !== null && (
                  <text
                    x={(a.x + b.x) / 2}
                    y={(a.y + b.y) / 2 - 7}
                    textAnchor="middle"
                    fontSize={10}
                    fill={override ? "var(--nc-accent)" : "var(--nc-muted)"}
                    style={{ paintOrder: "stroke", stroke: "var(--nc-bg)", strokeWidth: 3 }}
                  >
                    {bw.toLocaleString("en-US")} Mbps
                  </text>
                )}
              </g>
            );
          })}

          {/* connect rubber band */}
          {connectFrom && pointer && devMap.get(connectFrom) && (
            <line
              x1={devMap.get(connectFrom)!.x}
              y1={devMap.get(connectFrom)!.y}
              x2={pointer.x}
              y2={pointer.y}
              stroke="var(--nc-accent)"
              strokeWidth={2}
              strokeDasharray="6 5"
            />
          )}

          {/* queued packets (amber squares beside the sender) */}
          {snapshot?.waiting.map((w) => {
            const a = devMap.get(w.from);
            const b = devMap.get(w.to);
            if (!a || !b) return null;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len;
            const uy = dy / len;
            const shown = Math.min(w.n, 10);
            const sq = [];
            for (let i = 0; i < shown; i++) {
              const dist = Math.min(40 + i * 8, len * 0.45);
              sq.push(
                <rect
                  key={i}
                  x={a.x + ux * dist - uy * 9 - 3.5}
                  y={a.y + uy * dist + ux * 9 - 3.5}
                  width={7}
                  height={7}
                  rx={1.5}
                  fill={AMBER}
                  stroke="var(--nc-surface)"
                  strokeWidth={1}
                />,
              );
            }
            const lx = a.x + ux * Math.min(40 + shown * 8 + 6, len * 0.5) - uy * 9;
            const ly = a.y + uy * Math.min(40 + shown * 8 + 6, len * 0.5) + ux * 9;
            return (
              <g key={`${w.linkId}|${w.from}`}>
                {sq}
                <text
                  x={lx}
                  y={ly + 3}
                  fontSize={10}
                  fontWeight={700}
                  fill={AMBER}
                  style={{ paintOrder: "stroke", stroke: "var(--nc-bg)", strokeWidth: 3 }}
                >
                  {w.n}
                </text>
              </g>
            );
          })}

          {/* packets on the wire */}
          {snapshot?.moving.map((m, i) => {
            const a = devMap.get(m.from);
            const b = devMap.get(m.to);
            if (!a || !b) return null;
            const x = a.x + (b.x - a.x) * m.f;
            const y = a.y + (b.y - a.y) * m.f;
            if (m.kind === "ghost")
              return <circle key={i} cx={x} cy={y} r={3} fill="var(--nc-muted)" opacity={0.5} />;
            if (m.kind === "reply")
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={4}
                  fill="var(--nc-surface)"
                  stroke="var(--nc-accent)"
                  strokeWidth={2}
                />
              );
            return (
              <g key={i}>
                {m.transmitting && (
                  <circle
                    cx={x}
                    cy={y}
                    r={9}
                    fill="none"
                    stroke="var(--nc-accent)"
                    strokeOpacity={0.4}
                    strokeWidth={2}
                  />
                )}
                <circle cx={x} cy={y} r={5} fill="var(--nc-accent)" />
              </g>
            );
          })}

          {/* devices */}
          {devices.map((d) => {
            const sel = selected?.kind === "device" && selected.id === d.id;
            const isSrc = d.id === sourceId;
            const isDst = mode === "unicast" && d.id === destId;
            const q = snapshot?.waitingByDevice[d.id] ?? 0;
            const pending = connectFrom === d.id;
            return (
              <g
                key={d.id}
                data-device-id={d.id}
                transform={`translate(${d.x} ${d.y})`}
                style={{ cursor: tool.kind === "connect" ? "crosshair" : "grab" }}
              >
                {(sel || pending) && (
                  <circle
                    r={isEnd(d.type) ? 33 : 38}
                    fill="none"
                    stroke="var(--nc-accent)"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    opacity={0.8}
                  />
                )}
                {isSrc && isStarting && (
                  <g pointerEvents="none">
                    <circle r={30} fill="none" stroke="var(--nc-accent)" strokeWidth={2.5}>
                      <animate attributeName="r" from="26" to="46" dur="1s" repeatCount="indefinite" />
                      <animate attributeName="opacity" from="0.9" to="0" dur="1s" repeatCount="indefinite" />
                    </circle>
                    <circle
                      r={31}
                      fill="none"
                      stroke="var(--nc-accent)"
                      strokeWidth={2}
                      strokeDasharray="6 4"
                    >
                      <animateTransform
                        attributeName="transform"
                        type="rotate"
                        from="0"
                        to="360"
                        dur="1.5s"
                        repeatCount="indefinite"
                      />
                    </circle>
                  </g>
                )}
                <DeviceNodeArt type={d.type} />
                <text
                  y={46}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={600}
                  fill="var(--nc-text)"
                  style={{ paintOrder: "stroke", stroke: "var(--nc-bg)", strokeWidth: 3 }}
                >
                  {d.name}
                </text>
                {(isSrc || isDst) && (
                  <g transform="translate(-30 -40)">
                    <rect
                      width={isSrc ? 28 : 28}
                      height={14}
                      rx={4}
                      fill={isSrc ? "var(--nc-accent)" : "var(--nc-surface-2)"}
                      stroke="var(--nc-accent)"
                    />
                    <text
                      x={14}
                      y={10.5}
                      textAnchor="middle"
                      fontSize={9}
                      fontWeight={700}
                      fill={isSrc ? "var(--nc-accent-contrast)" : "var(--nc-accent)"}
                    >
                      {isSrc ? "SRC" : "DST"}
                    </text>
                  </g>
                )}
                {q > 0 && (
                  <g transform="translate(16 -42)">
                    <rect width={26} height={15} rx={7} fill={AMBER} />
                    <text x={13} y={11} textAnchor="middle" fontSize={10} fontWeight={700} fill="#1f1317">
                      {q > 999 ? "999+" : q}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* delivered / dropped flashes */}
          {snapshot?.deliverFlashes.slice(0, 40).map((f, i) => {
            const d = devMap.get(f.deviceId);
            if (!d) return null;
            return (
              <g key={`dv${i}`} transform={`translate(${d.x} ${d.y})`} opacity={1 - f.age}>
                <circle r={30 + f.age * 22} fill="none" stroke={GREEN} strokeWidth={3} />
                <text y={-34 - f.age * 10} textAnchor="middle" fontSize={20} fontWeight={800} fill={GREEN}>
                  ✓
                </text>
              </g>
            );
          })}
          {snapshot?.dropFlashes.slice(0, 40).map((f, i) => {
            const d = devMap.get(f.deviceId);
            if (!d) return null;
            return (
              <g key={`dr${i}`} transform={`translate(${d.x} ${d.y})`} opacity={1 - f.age}>
                <text
                  x={22}
                  y={-30 - f.age * 14}
                  textAnchor="middle"
                  fontSize={22}
                  fontWeight={800}
                  fill={RED}
                >
                  ✕
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* overlays */}
      <div className="pointer-events-none absolute left-2 top-2 max-w-[60%] rounded-lg border border-[var(--nc-border)] bg-[var(--nc-surface)]/90 px-2 py-1 text-[11px] text-[var(--nc-muted)]">
        {hint}
      </div>
      {notice && (
        <div
          role="status"
          className="absolute left-1/2 top-2 max-w-[70%] -translate-x-1/2 rounded-lg border border-[var(--nc-accent)] bg-[var(--nc-surface)] px-3 py-1 text-xs font-semibold text-[var(--nc-text)] shadow"
        >
          {notice}
        </div>
      )}
      {!devices.length && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p className="text-sm text-[var(--nc-muted)]">Pick a device from the palette to begin.</p>
        </div>
      )}
      <ul className="pointer-events-none absolute bottom-2 left-1/2 flex max-w-[calc(100%-1rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-surface)]/90 px-2 py-1 text-[10px] text-[var(--nc-muted)]">
        <li className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-sm" style={{ background: AMBER }} /> Queued
        </li>
        <li className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-full border-2 border-[var(--nc-accent)]/50">
            <span className="block h-full w-full rounded-full bg-[var(--nc-accent)]" />
          </span>
          Transmitting / in flight
        </li>
        <li className="flex items-center gap-1">
          <span style={{ color: GREEN }} className="font-bold">
            ✓
          </span>
          Delivered
        </li>
        <li className="flex items-center gap-1">
          <span style={{ color: RED }} className="font-bold">
            ✕
          </span>
          Dropped
        </li>
      </ul>
    </div>
  );
}