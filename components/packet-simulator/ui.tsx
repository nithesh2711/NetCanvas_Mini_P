"use client";

import type { ReactNode } from "react";
import type { EventKind, SimEvent } from "@/lib/packet-simulator/types";
import type { LiveStats } from "@/lib/packet-simulator/snapshot";

export const cx = (...p: (string | false | null | undefined)[]) => p.filter(Boolean).join(" ");

export const btn =
  "nc-btn-outline rounded-lg px-2 py-1 text-xs font-semibold whitespace-nowrap disabled:pointer-events-none disabled:opacity-40 aria-pressed:border-[var(--nc-accent)] aria-pressed:bg-[var(--nc-accent-soft)] aria-pressed:text-[var(--nc-accent)]";
export const btnPrimary =
  "nc-btn rounded-lg px-3 py-1 text-xs whitespace-nowrap disabled:pointer-events-none disabled:opacity-40";
export const field =
  "w-full min-w-0 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-surface-2)] px-2 py-1 text-xs text-[var(--nc-text)] outline-none focus:border-[var(--nc-accent)]";
export const box = "rounded-xl border border-[var(--nc-border)] bg-[var(--nc-surface)]";
export const heading = "text-[11px] font-bold uppercase tracking-wide text-[var(--nc-muted)]";

export const fmtNum = (n: number) => n.toLocaleString("en-US");

export function fmtMs(t: number): string {
  if (!Number.isFinite(t)) return "—";
  const a = Math.abs(t);
  return `${a >= 100 ? t.toFixed(1) : a >= 10 ? t.toFixed(2) : t.toFixed(3)} ms`;
}

export function Section({
  title,
  aside,
  children,
  className,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cx(
        "flex min-h-0 flex-col rounded-lg border border-[var(--nc-border)] bg-[var(--nc-surface-2)] p-2",
        className,
      )}
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <h3 className={heading}>{title}</h3>
        {aside}
      </div>
      <div className="min-h-0 flex-1 overflow-auto text-xs">{children}</div>
    </section>
  );
}

export function NumberField(props: {
  id: string;
  label: string;
  unit?: string;
  min: number;
  max: number;
  text: string;
  onText: (v: string) => void;
  error: string | null;
}) {
  const { id, label, unit, min, max, text, onText, error } = props;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-0.5 block text-[11px] font-semibold text-[var(--nc-muted)]">
        {label}
      </label>
      <div className="flex items-center gap-1">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          value={text}
          onChange={(e) => onText(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-msg`}
          className={cx(field, error && "!border-red-500")}
        />
        {unit && <span className="shrink-0 text-[11px] text-[var(--nc-muted)]">{unit}</span>}
      </div>
      <p id={`${id}-msg`} className="mt-0.5 text-[10px] leading-tight text-[var(--nc-muted)]">
        Valid range: {fmtNum(min)}–{fmtNum(max)}
        {unit ? ` ${unit}` : ""}
      </p>
      {error && (
        <p role="alert" className="mt-0.5 text-[10px] leading-tight text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

const KIND_COLOR: Record<EventKind, string> = {
  emit: "var(--nc-accent)",
  forward: "var(--nc-muted)",
  queued: "#f59e0b",
  drop: "#ef4444",
  deliver: "#22c55e",
  retransmit: "#f97316",
  reply: "var(--nc-accent)",
};

export function EventList({
  events,
  upto,
  limit = 60,
  empty,
}: {
  events: SimEvent[];
  /** index of the last visible event (inclusive), -1 for none */
  upto: number;
  limit?: number;
  empty: string;
}) {
  if (upto < 0) return <p className="text-[var(--nc-muted)]">{empty}</p>;
  const start = Math.max(0, upto - limit + 1);
  const rows = [];
  for (let i = upto; i >= start; i--) {
    const e = events[i];
    rows.push(
      <li key={i} className="flex gap-1.5 py-0.5 leading-snug">
        <span
          className="mt-1 h-2 w-2 shrink-0 rounded-full"
          style={{ background: KIND_COLOR[e.kind] }}
          aria-hidden="true"
        />
        <span className="shrink-0 tabular-nums text-[var(--nc-muted)]">{fmtMs(e.t)}</span>
        <span className="min-w-0 break-words">{e.text}</span>
      </li>,
    );
  }
  return (
    <>
      <ul>{rows}</ul>
      {start > 0 && (
        <p className="mt-1 text-[10px] text-[var(--nc-muted)]">
          Showing the latest {limit} of {fmtNum(upto + 1)} events so far.
        </p>
      )}
    </>
  );
}

export function StatusChip({ status }: { status: string }) {
  const map: Record<string, string> = {
    idle: "Idle",
    playing: "Running",
    paused: "Paused",
    stopped: "Stopped",
    finished: "Finished",
  };
  return (
    <span
      className={cx(
        "rounded-full border px-2 py-0.5 text-[11px] font-semibold",
        status === "playing"
          ? "border-[var(--nc-accent)] bg-[var(--nc-accent-soft)] text-[var(--nc-accent)]"
          : "border-[var(--nc-border)] text-[var(--nc-muted)]",
      )}
    >
      {map[status] ?? status}
    </span>
  );
}

export function StatsGrid({
  stats,
  planned,
  bandwidth,
  totalWaiting,
  maxChannelWaiting,
  queueCap,
  progress,
  retransmitOn,
  repliesOn,
}: {
  stats: LiveStats;
  planned: number;
  bandwidth: number | null;
  totalWaiting: number;
  maxChannelWaiting: number;
  queueCap: number | null;
  progress: number;
  retransmitOn: boolean;
  repliesOn: boolean;
}) {
  const Tile = ({
    label,
    value,
    tone,
    valueClassName,
  }: {
    label: string;
    value: string;
    tone?: string;
    valueClassName?: string;
  }) => (
    <div className="rounded-lg border border-[var(--nc-border)] bg-[var(--nc-surface)] px-2 py-1">
      <div className="text-[10px] text-[var(--nc-muted)]">{label}</div>
      <div
        className={cx("text-sm font-bold tabular-nums", valueClassName)}
        style={tone ? { color: tone } : undefined}
      >
        {value}
      </div>
    </div>
  );
  return (
    <div>
      <div className="grid grid-cols-2 gap-1.5">
        <Tile label="Total packets sent" value={`${fmtNum(stats.sent)} / ${fmtNum(planned)}`} />
        <Tile label="Packets delivered" value={fmtNum(stats.delivered)} tone="#22c55e" />
        <Tile
          label="Packets dropped"
          value={fmtNum(stats.dropEvents)}
          tone="#ef4444"
          valueClassName="text-base leading-snug"
        />
        <Tile label="Packet loss" value={`${stats.lossPct.toFixed(1)} %`} tone="#ef4444" />
        <Tile label="Current bandwidth" value={bandwidth === null ? "—" : `${fmtNum(bandwidth)} Mbps`} />
        <Tile label="Throughput so far" value={`${stats.throughputMbps.toFixed(1)} Mbps`} />
        <Tile
          label="Queue occupancy"
          value={
            queueCap === null
              ? "—"
              : `${fmtNum(totalWaiting)} waiting · peak ${maxChannelWaiting}/${fmtNum(queueCap)}`
          }
          tone="#f59e0b"
        />
        <Tile label="Resolved (delivered + lost)" value={`${fmtNum(stats.resolved)} / ${fmtNum(planned)}`} />
        {retransmitOn && (
          <>
            <Tile label="Retransmissions" value={fmtNum(stats.retransmissions)} tone="#f97316" />
            <Tile label="Lost after retries" value={fmtNum(stats.lost)} tone="#ef4444" />
          </>
        )}
        {repliesOn && (
          <Tile
            label="Server replies"
            value={`${fmtNum(stats.repliesDelivered)} / ${fmtNum(stats.repliesSent)}`}
          />
        )}
      </div>
      <div className="mt-2">
        <div className="mb-0.5 flex justify-between text-[10px] text-[var(--nc-muted)]">
          <span>Transmission progress</span>
          <span className="tabular-nums">{Math.round(progress * 100)}%</span>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-[var(--nc-border)]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
        >
          <div className="h-full bg-[var(--nc-accent)]" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>
    </div>
  );
}