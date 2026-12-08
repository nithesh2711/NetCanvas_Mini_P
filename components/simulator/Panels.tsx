"use client";

// components/simulator/Panels.tsx
// Small presentational panels: palette, legend, summary, details, event log, simulation toolbar.
import { useEffect, useRef, useState, type DragEvent } from "react";
import DeviceIcon from "@/components/simulator/DeviceIcon";
import { SPEEDS, type SimEvent, type SimStatus } from "@/components/simulator/useSimulation";
import type { TransmissionMode } from "@/lib/simulator/engine";
import { DEVICE_META, DEVICE_ORDER } from "@/lib/simulator/devices";
import { validateName } from "@/lib/simulator/graph";
import type { DeviceType, Selection, SimDevice, SimLink } from "@/lib/simulator/types";

// ------------------------------------------------------------------ palette
export function DevicePalette(props: {
  armed: DeviceType | null;
  hinted: DeviceType[];
  onArm: (t: DeviceType | null) => void;
}) {
  const dragStart = (e: DragEvent, t: DeviceType) => {
    e.dataTransfer.setData("text/netcanvas-device", t);
    e.dataTransfer.effectAllowed = "copy";
  };
  return (
    <div className="sim-palette" role="group" aria-label="Device palette">
      {DEVICE_ORDER.map((t) => (
        <button
          key={t}
          type="button"
          draggable
          onDragStart={(e) => dragStart(e, t)}
          aria-pressed={props.armed === t}
          className={`sim-palette-item${props.armed === t ? " is-armed" : ""}${props.hinted.includes(t) ? " is-hinted" : ""}`}
          onClick={() => props.onArm(props.armed === t ? null : t)}
          title={DEVICE_META[t].blurb}
        >
          <DeviceIcon type={t} size={34} />
          <span>{DEVICE_META[t].paletteLabel}</span>
        </button>
      ))}
    </div>
  );
}

// ------------------------------------------------------------------ legend (top-right of workspace)
export function SelectionLegend(props: { device?: SimDevice; link?: { a: SimDevice; b: SimDevice } }) {
  return (
    <div className="sim-legend" aria-live="polite">
      <span className="sim-legend-title">Diagram Legend</span>
      {props.device ? (
        <span className="sim-legend-row">
          <DeviceIcon type={props.device.type} size={26} />
          <span>
            {DEVICE_META[props.device.type].label} — {props.device.name}
          </span>
        </span>
      ) : props.link ? (
        <span className="sim-legend-row">
          <svg width="30" height="22" viewBox="0 0 30 22" aria-hidden="true">
            <line x1="3" y1="11" x2="27" y2="11" className="sim-link is-selected" />
          </svg>
          <span>
            Link — {props.link.a.name} ↔ {props.link.b.name}
          </span>
        </span>
      ) : (
        <span className="sim-legend-empty">Select a device to view its legend.</span>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ summary below workspace
export function DeviceSummary(props: {
  devices: SimDevice[];
  highlight: DeviceType | null;
  onToggle: (t: DeviceType) => void;
}) {
  const counts = DEVICE_ORDER.map((t) => ({ t, n: props.devices.filter((d) => d.type === t).length })).filter((c) => c.n > 0);
  return (
    <section className="sim-summary" aria-labelledby="sim-summary-title">
      <h2 id="sim-summary-title">Devices Used in Your Network</h2>
      {counts.length === 0 ? (
        <p className="sim-muted">No devices added yet. Select a device from the palette to get started.</p>
      ) : (
        <ul>
          {counts.map(({ t, n }) => (
            <li key={t}>
              <button
                type="button"
                aria-pressed={props.highlight === t}
                className={`sim-summary-item${props.highlight === t ? " is-on" : ""}`}
                onClick={() => props.onToggle(t)}
                title={`Highlight all ${DEVICE_META[t].label} devices in the workspace`}
              >
                <DeviceIcon type={t} size={28} />
                <span>
                  {DEVICE_META[t].label} — {n}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// ------------------------------------------------------------------ selected device / link
export function DetailsPanel(props: {
  devices: SimDevice[];
  links: SimLink[];
  selection: Selection;
  degree: (id: string) => number;
  onRename: (id: string, name: string) => void;
  onDeleteDevice: (id: string) => void;
  onDeleteLink: (id: string) => void;
}) {
  const sel = props.selection;
  if (!sel) return <p className="sim-muted">Click a device or a link to see its details.</p>;
  if (sel.kind === "link") {
    const l = props.links.find((x) => x.id === sel.id);
    const a = props.devices.find((d) => d.id === l?.a);
    const b = props.devices.find((d) => d.id === l?.b);
    if (!l || !a || !b) return null;
    return (
      <div className="sim-details">
        <strong>Connection</strong>
        <p>{a.name} ↔ {b.name}</p>
        <p className="sim-muted">Status: Active. Both ends are connected to existing devices.</p>
        <button type="button" className="nc-btn-outline" onClick={() => props.onDeleteLink(l.id)}>Delete connection</button>
      </div>
    );
  }
  const d = props.devices.find((x) => x.id === sel.id);
  if (!d) return null;
  return (
    <RenameForm
      key={d.id}
      device={d}
      degree={props.degree(d.id)}
      devices={props.devices}
      onRename={props.onRename}
      onDelete={props.onDeleteDevice}
    />
  );
}

function RenameForm(props: {
  device: SimDevice;
  degree: number;
  devices: SimDevice[];
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}) {
  const { device } = props;
  const [value, setValue] = useState(device.name);
  const [error, setError] = useState<string | null>(null);
  const submit = () => {
    const err = validateName(props.devices, device.id, value);
    setError(err);
    if (!err) props.onRename(device.id, value);
  };
  return (
    <div className="sim-details">
      <div className="sim-details-head">
        <DeviceIcon type={device.type} size={34} />
        <div>
          <strong>{device.name}</strong>
          <div className="sim-muted">{DEVICE_META[device.type].label} · {props.degree} connection{props.degree === 1 ? "" : "s"}</div>
        </div>
      </div>
      <p className="sim-muted">{DEVICE_META[device.type].blurb}</p>
      <label className="sim-field">
        <span>Name</span>
        <input
          value={value}
          maxLength={20}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          aria-invalid={!!error}
        />
      </label>
      {error && <p className="sim-error" role="alert">{error}</p>}
      <div className="sim-row">
        <button type="button" className="nc-btn-outline" onClick={submit}>Rename</button>
        <button type="button" className="nc-btn-outline" onClick={() => props.onDelete(device.id)}>Delete device</button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ event log
export function EventLog({ events }: { events: SimEvent[] }) {
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [events.length]);
  return (
    <ol className="sim-log" ref={ref} role="log" aria-label="Simulation event log">
      {events.length === 0 && <li className="sim-muted">Events will appear here when you send a packet.</li>}
      {events.map((e, i) => (
        <li key={e.id} className={`is-${e.level}`}>
          <span className="sim-log-n">{i + 1}</span>
          <time>{e.time}</time>
          <span>{e.text}</span>
        </li>
      ))}
    </ol>
  );
}

// ------------------------------------------------------------------ simulation toolbar
export interface SimControlsProps {
  status: SimStatus;
  hasPacket: boolean;
  ends: SimDevice[];
  srcId: string;
  dstId: string;
  speed: number;
  reply: boolean;
  transmissionMode: TransmissionMode;
  relayEndDevices: boolean;
  showInfo: boolean;
  showLog: boolean;
  showTrail: boolean;
  onSrc: (id: string) => void;
  onDst: (id: string) => void;
  onSend: () => void;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStep: () => void;
  onStop: () => void;
  onReset: () => void;
  onSpeed: (v: number) => void;
  onReply: (v: boolean) => void;
  onTransmissionMode: (mode: TransmissionMode) => void;
  onRelayEndDevices: (enabled: boolean) => void;
  onToggleInfo: () => void;
  onToggleLog: () => void;
  onToggleTrail: () => void;
  canReset: boolean;
}

export function SimulationControls(c: SimControlsProps) {
  const running = c.status === "running";
  const paused = c.status === "paused";
  const enough = c.ends.length >= 2;
  return (
    <section className="sim-controls" aria-label="Simulation controls">
      <div className="sim-row sim-selects">
        <label className="sim-field">
          <span>Source</span>
          <select value={c.srcId} onChange={(e) => c.onSrc(e.target.value)} disabled={running || paused || c.hasPacket}>
            {c.ends.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        <label className="sim-field">
          <span>Destination</span>
          <select value={c.dstId} onChange={(e) => c.onDst(e.target.value)} disabled={running || paused || c.hasPacket}>
            {c.ends.filter((d) => d.id !== c.srcId).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        <label className="sim-field">
          <span>Transmission mode</span>
          <select
            value={c.transmissionMode}
            onChange={(e) => c.onTransmissionMode(e.target.value === "fanout" ? "fanout" : "unicast")}
            disabled={running || paused || c.hasPacket}
          >
            <option value="unicast">Single path (unicast)</option>
            <option value="fanout">Send to all connected devices (multi-link)</option>
          </select>
        </label>
        <label className="sim-check" title="Educational mode lets intermediate PCs, laptops and servers relay packets.">
          <input
            type="checkbox"
            checked={c.relayEndDevices}
            onChange={(e) => c.onRelayEndDevices(e.target.checked)}
            disabled={running || paused || c.hasPacket}
          />
          <span>Allow end-device relay (educational)</span>
        </label>
        <label className="sim-check">
          <input type="checkbox" checked={c.reply} onChange={(e) => c.onReply(e.target.checked)} disabled={running || paused || c.hasPacket || c.transmissionMode === "fanout"} />
          <span>Server replies</span>
        </label>
      </div>

      <div className="sim-row sim-buttons">
        <button type="button" className="nc-btn-outline" onClick={c.onSend} disabled={!enough || running || paused || c.hasPacket} title="Create a packet at the source and wait">Send Packet</button>
        <button type="button" className="nc-btn" onClick={c.onStart} disabled={!enough || running || paused}>Start</button>
        {paused ? (
          <button type="button" className="nc-btn-outline" onClick={c.onResume}>Resume</button>
        ) : (
          <button type="button" className="nc-btn-outline" onClick={c.onPause} disabled={!running}>Pause</button>
        )}
        <button type="button" className="nc-btn-outline" onClick={c.onStep} disabled={!enough} title="Move the packet one hop, then pause">Step</button>
        <button type="button" className="nc-btn-outline" onClick={c.onStop} disabled={!(running || paused || c.hasPacket)} title="Cancel the transmission and remove the packet">Stop</button>
        <button type="button" className="nc-btn-outline" onClick={c.onReset} disabled={!c.canReset} title="Clear the packet, log and counters (keeps your layout)">Reset</button>
      </div>

      <div className="sim-row sim-options">
        <div className="sim-seg" role="group" aria-label="Simulation speed">
          {SPEEDS.map((s) => (
            <button key={s.id} type="button" aria-pressed={c.speed === s.value} className={c.speed === s.value ? "is-on" : ""} onClick={() => c.onSpeed(s.value)}>{s.label}</button>
          ))}
        </div>
        <label className="sim-check"><input type="checkbox" checked={c.showInfo} onChange={c.onToggleInfo} /><span>Device information</span></label>
        <label className="sim-check"><input type="checkbox" checked={c.showLog} onChange={c.onToggleLog} /><span>Event log</span></label>
        <label className="sim-check"><input type="checkbox" checked={c.showTrail} onChange={c.onToggleTrail} /><span>Packet trail</span></label>
      </div>
      {!enough && <p className="sim-muted">Add at least two end devices (PC, Laptop or Server) to send a packet.</p>}
      {c.transmissionMode === "fanout" && (
        <p className="sim-muted">
          Fan-out sends independent copies across connected links and forwards them without loops. This demonstrates simplified broadcast behavior, not normal unicast.
        </p>
      )}
    </section>
  );
}
