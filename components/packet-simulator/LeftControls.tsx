"use client";

import { useState } from "react";
import { DEVICE_META, DEVICE_ORDER } from "@/lib/simulator/devices";
import { validateNumber } from "@/lib/packet-simulator/validation";
import { LIMITS, type PsDevice, type PsLink, type Selection, type Tool } from "@/lib/packet-simulator/types";
import { DeviceMiniIcon } from "./DeviceGlyph";
import { Section, btn, cx, field, fmtNum } from "./ui";

interface Props {
  tool: Tool;
  setTool: (t: Tool) => void;
  selected: Selection | null;
  devices: PsDevice[];
  links: PsLink[];
  globalBandwidth: number | null;
  confirmClear: boolean;
  onDeleteSelected: () => void;
  onZoom: (t: "in" | "out" | "fit") => void;
  onLoadExample: () => void;
  onClear: () => void;
  onSetLinkBandwidth: (id: string, v: number | undefined) => void;
}

function LinkDetails({
  link,
  devices,
  globalBandwidth,
  onSet,
}: {
  link: PsLink;
  devices: PsDevice[];
  globalBandwidth: number | null;
  onSet: (id: string, v: number | undefined) => void;
}) {
  const [text, setText] = useState(link.bandwidthMbps !== undefined ? String(link.bandwidthMbps) : "");
  const nm = (id: string) => devices.find((d) => d.id === id)?.name ?? id;
  const res =
    text === ""
      ? null
      : validateNumber(text, {
          label: "Link bandwidth",
          min: LIMITS.bandwidth.min,
          max: LIMITS.bandwidth.max,
          unit: "Mbps",
        });
  const error = res && !res.ok ? res.message : null;

  const commit = () => {
    if (text === "") {
      if (link.bandwidthMbps !== undefined) onSet(link.id, undefined);
    } else if (res && res.ok && res.value !== link.bandwidthMbps) {
      onSet(link.id, res.value);
    }
  };

  return (
    <div className="space-y-1">
      <p>
        <span className="text-[var(--nc-muted)]">Link: </span>
        <strong>
          {nm(link.a)} ↔ {nm(link.b)}
        </strong>
      </p>
      <label htmlFor="ps-link-bw" className="block text-[11px] text-[var(--nc-muted)]">
        Link bandwidth override (blank = global{globalBandwidth ? `, ${fmtNum(globalBandwidth)} Mbps` : ""})
      </label>
      <div className="flex items-center gap-1">
        <input
          id="ps-link-bw"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && commit()}
          aria-invalid={error ? true : undefined}
          className={cx(field, "max-w-28", error && "!border-red-500")}
        />
        <span className="text-[11px] text-[var(--nc-muted)]">Mbps</span>
      </div>
      {error && (
        <p role="alert" className="text-[10px] leading-tight text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

export default function LeftControls(props: Props) {
  const { tool, setTool, selected, devices, links, globalBandwidth, confirmClear } = props;
  const placing = tool.kind === "place" ? tool.type : null;

  const sel =
    selected?.kind === "device"
      ? devices.find((d) => d.id === selected.id)
      : undefined;
  const selLink = selected?.kind === "link" ? links.find((l) => l.id === selected.id) : undefined;

  const instruction =
    tool.kind === "place"
      ? `Click the workspace to place a ${DEVICE_META[tool.type].label}. Add as many as you like.`
      : tool.kind === "connect"
        ? "Connect mode: click one device, then another."
        : devices.length === 0
          ? "Pick a device from the palette to begin."
          : "Pick a device from the palette to add more, or drag devices to rearrange.";

  return (
    <div className="flex h-full min-h-0 flex-col gap-1.5 overflow-y-auto rounded-xl border border-[var(--nc-border)] bg-[var(--nc-surface)] p-2">
      <h2 className="text-[11px] font-bold uppercase tracking-wide text-[var(--nc-muted)]">
        Devices &amp; workspace
      </h2>

      <div className="grid grid-cols-3 gap-1" role="group" aria-label="Device palette">
        {DEVICE_ORDER.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={placing === t}
            title={DEVICE_META[t].blurb}
            onClick={() => setTool(placing === t ? { kind: "select" } : { kind: "place", type: t })}
            className={cx(btn, "flex flex-col items-center gap-0 !px-1 !py-0.5")}
          >
            <DeviceMiniIcon type={t} />
            <span className="text-[10px]">{DEVICE_META[t].label}</span>
          </button>
        ))}
      </div>

      <p className="text-[11px] text-[var(--nc-muted)]">{instruction}</p>

      <div className="flex flex-wrap gap-1">
        <button type="button" className={btn} aria-pressed={tool.kind === "select"} onClick={() => setTool({ kind: "select" })}>
          Select
        </button>
        <button type="button" className={btn} aria-pressed={tool.kind === "connect"} onClick={() => setTool({ kind: "connect" })}>
          Connect
        </button>
        <button type="button" className={btn} disabled={!selected} onClick={props.onDeleteSelected}>
          Delete selected
        </button>
      </div>
      <div className="flex flex-wrap gap-1">
        <button type="button" className={btn} onClick={() => props.onZoom("out")} aria-label="Zoom out" title="Zoom out">
          −
        </button>
        <button type="button" className={btn} onClick={() => props.onZoom("in")} aria-label="Zoom in" title="Zoom in">
          +
        </button>
        <button type="button" className={btn} onClick={() => props.onZoom("fit")}>
          Fit
        </button>
        <button type="button" className={btn} onClick={props.onLoadExample}>
          Load example
        </button>
        <button type="button" className={btn} onClick={props.onClear} disabled={!devices.length}>
          {confirmClear ? "Click again to confirm" : "Clear Workspace"}
        </button>
      </div>

      <Section title="Selected Item" className="min-h-[72px] flex-1">
        {!selected ? (
          <p className="text-[var(--nc-muted)]">Click a device or a link to see its details.</p>
        ) : sel ? (
          <div className="space-y-0.5">
            <p>
              <strong>{sel.name}</strong> · {DEVICE_META[sel.type].paletteLabel}
            </p>
            <p className="text-[var(--nc-muted)]">{DEVICE_META[sel.type].blurb}</p>
            <p>
              <span className="text-[var(--nc-muted)]">Connected to: </span>
              {(() => {
                const names = links
                  .filter((l) => l.a === sel.id || l.b === sel.id)
                  .map((l) => devices.find((d) => d.id === (l.a === sel.id ? l.b : l.a))?.name)
                  .filter(Boolean);
                return names.length ? names.join(", ") : "nothing yet";
              })()}
            </p>
          </div>
        ) : selLink ? (
          <LinkDetails
            key={selLink.id}
            link={selLink}
            devices={devices}
            globalBandwidth={globalBandwidth}
            onSet={props.onSetLinkBandwidth}
          />
        ) : null}
      </Section>
    </div>
  );
}