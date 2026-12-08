"use client";

import { DEVICE_META } from "@/lib/simulator/devices";
import { EMPTY_STATS, type Snapshot } from "@/lib/packet-simulator/snapshot";
import type { PsDevice, PsLink, Selection, SimResult } from "@/lib/packet-simulator/types";
import { EventList, Section, StatsGrid, StatusChip, cx, fmtNum } from "./ui";

/* ───────────── LEFT: network structure, workspace activity, run set-up ───────────── */
export function LeftSidePanel({
  devices,
  links,
  selected,
  activity,
  run,
  status,
  onSelect,
}: {
  devices: PsDevice[];
  links: PsLink[];
  selected: Selection | null;
  activity: string[];
  run: SimResult | null;
  status: string;
  onSelect: (s: Selection) => void;
}) {
  const nm = (id: string) => devices.find((d) => d.id === id)?.name ?? id;
  const degree = (id: string) => links.filter((l) => l.a === id || l.b === id).length;

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <Section
        title="Devices used in your network"
        aside={
          <span className="text-[10px] text-[var(--nc-muted)]">
            {devices.length} devices · {links.length} links
          </span>
        }
        className="min-h-[120px] flex-1"
      >
        {!devices.length ? (
          <p className="text-[var(--nc-muted)]">No devices yet.</p>
        ) : (
          <ul className="space-y-0.5">
            {devices.map((d) => (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => onSelect({ kind: "device", id: d.id })}
                  className={cx(
                    "flex w-full items-center justify-between gap-2 rounded px-1.5 py-0.5 text-left hover:bg-[var(--nc-accent-soft)]",
                    selected?.kind === "device" && selected.id === d.id && "bg-[var(--nc-accent-soft)]",
                  )}
                >
                  <span className="font-semibold">{d.name}</span>
                  <span className="text-[10px] text-[var(--nc-muted)]">
                    {DEVICE_META[d.type].label} · {degree(d.id)} link{degree(d.id) === 1 ? "" : "s"}
                  </span>
                </button>
              </li>
            ))}
            {links.length > 0 && (
              <li className="pt-1 text-[10px] font-bold uppercase text-[var(--nc-muted)]">Connections</li>
            )}
            {links.map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => onSelect({ kind: "link", id: l.id })}
                  className={cx(
                    "w-full rounded px-1.5 py-0.5 text-left hover:bg-[var(--nc-accent-soft)]",
                    selected?.kind === "link" && selected.id === l.id && "bg-[var(--nc-accent-soft)]",
                  )}
                >
                  {nm(l.a)} ↔ {nm(l.b)}
                  {l.bandwidthMbps !== undefined && (
                    <span className="ml-1 text-[10px] text-[var(--nc-accent)]">{fmtNum(l.bandwidthMbps)} Mbps</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Event log" className="min-h-[110px] flex-1">
        {!activity.length ? (
          <p className="text-[var(--nc-muted)]">Workspace activity (adding, connecting, running) appears here.</p>
        ) : (
          <ul>
            {activity.slice(0, 80).map((a, i) => (
              <li key={i} className="py-0.5 leading-snug">
                {a}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Packet status" aside={<StatusChip status={status} />} className="min-h-[110px] flex-1">
        {!run ? (
          <p className="text-[var(--nc-muted)]">No packets sent yet. Configure the transmission and press Send Packet.</p>
        ) : (
          <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5">
            <dt className="text-[var(--nc-muted)]">Mode</dt>
            <dd>{run.config.mode === "unicast" ? "Single path (unicast)" : "All connected devices"}</dd>
            <dt className="text-[var(--nc-muted)]">Route</dt>
            <dd className="break-words">
              {run.config.mode === "unicast"
                ? run.primaryPath.map(nm).join(" → ")
                : `${nm(run.config.sourceId)} → ${run.targets.map(nm).join(", ")}`}
            </dd>
            <dt className="text-[var(--nc-muted)]">Packets planned</dt>
            <dd className="tabular-nums">{fmtNum(run.totalDataUnits)}</dd>
            <dt className="text-[var(--nc-muted)]">Bandwidth</dt>
            <dd>{fmtNum(run.config.bandwidthMbps)} Mbps</dd>
            <dt className="text-[var(--nc-muted)]">Queue capacity</dt>
            <dd>{fmtNum(run.config.queueCapacity)} packets</dd>
            <dt className="text-[var(--nc-muted)]">Packet size</dt>
            <dd>{fmtNum(run.config.packetSizeBytes)} bytes</dd>
            {run.ghostCopies > 0 && (
              <>
                <dt className="text-[var(--nc-muted)]">Hub copies</dt>
                <dd>{fmtNum(run.ghostCopies)} repeated on other ports</dd>
              </>
            )}
            {run.warnings.map((w, i) => (
              <dd key={i} className="col-span-2 text-[11px] text-[#f59e0b]">
                {w}
              </dd>
            ))}
          </dl>
        )}
      </Section>
    </div>
  );
}

/* ───────────── RIGHT: live packet behaviour ───────────── */
export function RightSidePanel({
  devices,
  run,
  snapshot,
  status,
}: {
  devices: PsDevice[];
  run: SimResult | null;
  snapshot: Snapshot | null;
  status: string;
}) {
  const cap = run?.config.queueCapacity ?? null;
  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <Section title="Devices used in your network" className="min-h-[120px] flex-1">
        {!devices.length ? (
          <p className="text-[var(--nc-muted)]">No devices yet.</p>
        ) : !run || !snapshot ? (
          <p className="text-[var(--nc-muted)]">Live queue and traffic per device appears here during a run.</p>
        ) : (
          <table className="w-full text-[11px]">
            <thead>
              <tr className="text-left text-[var(--nc-muted)]">
                <th className="font-semibold">Device</th>
                <th className="font-semibold">Queue</th>
                <th className="font-semibold">Out</th>
                <th className="font-semibold">Drops</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {devices.map((d) => {
                const q = snapshot.waitingByDevice[d.id] ?? 0;
                return (
                  <tr key={d.id}>
                    <td className="py-0.5 font-semibold">{d.name}</td>
                    <td style={q > 0 ? { color: "#f59e0b" } : undefined}>
                      {q}/{cap}
                      <span className="text-[var(--nc-muted)]"> (peak {run.peakQueueByDevice[d.id] ?? 0})</span>
                    </td>
                    <td>{fmtNum(snapshot.handledByDevice[d.id] ?? 0)}</td>
                    <td style={(snapshot.droppedByDevice[d.id] ?? 0) > 0 ? { color: "#ef4444" } : undefined}>
                      {fmtNum(snapshot.droppedByDevice[d.id] ?? 0)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Section>

      <Section title="Event log" className="min-h-[110px] flex-1">
        <EventList
          events={run?.events ?? []}
          upto={snapshot?.lastEventIdx ?? -1}
          limit={100}
          empty="Packet events (created, queued, forwarded, dropped, delivered) appear here with their simulated time."
        />
      </Section>

      <Section title="Packet status" aside={<StatusChip status={status} />} className="min-h-[150px] flex-[1.3]">
        <StatsGrid
          stats={snapshot?.stats ?? EMPTY_STATS}
          planned={run?.totalDataUnits ?? 0}
          bandwidth={run?.config.bandwidthMbps ?? null}
          totalWaiting={snapshot?.totalWaiting ?? 0}
          maxChannelWaiting={snapshot?.maxChannelWaiting ?? 0}
          queueCap={cap}
          progress={snapshot?.timeProgress ?? 0}
          retransmitOn={!!run?.config.retransmit}
          repliesOn={!!run?.config.serverReplies}
        />
      </Section>
    </div>
  );
}