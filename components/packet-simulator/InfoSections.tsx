"use client";

import { DEVICE_META } from "@/lib/simulator/devices";
import type { Snapshot } from "@/lib/packet-simulator/snapshot";
import type { PsDevice, PsLink, Selection, SimResult } from "@/lib/packet-simulator/types";
import { box, fmtMs, fmtNum } from "./ui";

export function DeviceInfo({
  selected,
  devices,
  links,
  run,
  snapshot,
}: {
  selected: Selection | null;
  devices: PsDevice[];
  links: PsLink[];
  run: SimResult | null;
  snapshot: Snapshot | null;
}) {
  if (!selected) return <p className="text-[var(--nc-muted)]">Select a device or link to see its live information.</p>;
  const nm = (id: string) => devices.find((d) => d.id === id)?.name ?? id;

  if (selected.kind === "device") {
    const d = devices.find((x) => x.id === selected.id);
    if (!d) return null;
    const cap = run?.config.queueCapacity;
    return (
      <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5">
        <dt className="text-[var(--nc-muted)]">Name</dt>
        <dd className="font-semibold">{d.name}</dd>
        <dt className="text-[var(--nc-muted)]">Type</dt>
        <dd>{DEVICE_META[d.type].label}</dd>
        <dt className="text-[var(--nc-muted)]">Queue now</dt>
        <dd className="tabular-nums">
          {snapshot ? `${snapshot.waitingByDevice[d.id] ?? 0}${cap ? ` / ${fmtNum(cap)}` : ""}` : "—"}
        </dd>
        <dt className="text-[var(--nc-muted)]">Peak queue</dt>
        <dd className="tabular-nums">{run ? `${run.peakQueueByDevice[d.id] ?? 0} (whole run)` : "—"}</dd>
        <dt className="text-[var(--nc-muted)]">Packets sent out</dt>
        <dd className="tabular-nums">{snapshot ? fmtNum(snapshot.handledByDevice[d.id] ?? 0) : "—"}</dd>
        <dt className="text-[var(--nc-muted)]">Packets dropped here</dt>
        <dd className="tabular-nums">{snapshot ? fmtNum(snapshot.droppedByDevice[d.id] ?? 0) : "—"}</dd>
      </dl>
    );
  }

  const l = links.find((x) => x.id === selected.id);
  if (!l) return null;
  const bw = l.bandwidthMbps ?? run?.config.bandwidthMbps;
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5">
      <dt className="text-[var(--nc-muted)]">Link</dt>
      <dd className="font-semibold">
        {nm(l.a)} ↔ {nm(l.b)}
      </dd>
      <dt className="text-[var(--nc-muted)]">Bandwidth</dt>
      <dd>{bw ? `${fmtNum(bw)} Mbps` : "global setting"}</dd>
      <dt className="text-[var(--nc-muted)]">Packets carried</dt>
      <dd className="tabular-nums">{snapshot ? fmtNum(snapshot.handledByLink[l.id] ?? 0) : "—"}</dd>
    </dl>
  );
}

export function PacketTrail({
  run,
  cursor,
  devices,
  trackUnit,
  setTrackUnit,
}: {
  run: SimResult | null;
  cursor: number;
  devices: PsDevice[];
  trackUnit: number;
  setTrackUnit: (n: number) => void;
}) {
  if (!run) return <p className="text-[var(--nc-muted)]">Send a packet to see its path hop by hop.</p>;
  const nm = (id: string) => devices.find((d) => d.id === id)?.name ?? id;
  const total = run.totalDataUnits;
  const unit = run.units[trackUnit - 1];
  if (!unit) return null;

  const ids = [unit.id, ...(unit.replyId ? [unit.replyId] : [])];
  const lines: { t: number; text: string; tone: string }[] = [];
  for (const id of ids) {
    const u = run.units[id - 1];
    for (const s of run.segmentsByUnit.get(id) ?? []) {
      if (s.enqueueT > cursor) continue;
      const state =
        cursor < s.txStartT
          ? "queued"
          : cursor < s.txEndT
            ? "transmitting"
            : cursor < s.arriveT
              ? "in flight"
              : "arrived";
      const tag = u.kind === "reply" ? "reply" : s.attempt > 1 ? `retry ${s.attempt - 1}` : "";
      lines.push({
        t: s.enqueueT,
        text: `${tag ? `[${tag}] ` : ""}${nm(s.from)} → ${nm(s.to)} · ${state} · waited ${fmtMs(s.txStartT - s.enqueueT)} · arrives ${fmtMs(s.arriveT)}`,
        tone: state === "queued" ? "#f59e0b" : "var(--nc-text)",
      });
    }
    for (const d of run.drops) {
      if (d.unit === id && d.t <= cursor) {
        lines.push({
          t: d.t,
          text: `✕ ${d.attempt > 1 ? `[retry ${d.attempt - 1}] ` : ""}dropped at ${nm(d.deviceId)}: queue full`,
          tone: "#ef4444",
        });
      }
    }
    if (u.deliveredT !== null && u.deliveredT <= cursor) {
      lines.push({ t: u.deliveredT, text: `✓ ${u.kind === "reply" ? "reply " : ""}delivered to ${nm(u.dstId)}`, tone: "#22c55e" });
    }
  }
  lines.sort((a, b) => a.t - b.t);

  const outcome =
    unit.deliveredT !== null && unit.deliveredT <= cursor
      ? "delivered"
      : unit.lostT !== null && unit.lostT <= cursor
        ? "lost"
        : unit.emitT <= cursor
          ? "in progress"
          : "not sent yet";

  return (
    <div>
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <label htmlFor="ps-track" className="text-[11px] text-[var(--nc-muted)]">
          Track packet #
        </label>
        <input
          id="ps-track"
          type="number"
          min={1}
          max={total}
          value={trackUnit}
          onChange={(e) => {
            const n = Math.floor(Number(e.target.value));
            if (Number.isFinite(n)) setTrackUnit(Math.min(total, Math.max(1, n)));
          }}
          className={`${box} w-20 px-1.5 py-0.5 text-xs`}
        />
        <span className="text-[11px] text-[var(--nc-muted)]">
          of {fmtNum(total)} · {unit.label} · <strong>{outcome}</strong>
        </span>
      </div>
      {lines.length === 0 ? (
        <p className="text-[var(--nc-muted)]">This packet has not entered the network yet.</p>
      ) : (
        <ol className="space-y-0.5">
          {lines.map((l, i) => (
            <li key={i} className="leading-snug" style={{ color: l.tone }}>
              {l.text}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}