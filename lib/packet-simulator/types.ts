// lib/packet-simulator/types.ts
import type { DeviceType } from "@/lib/simulator/types";

export type { DeviceType };

export const LIMITS = {
  packets: { min: 1, max: 10000 },
  bandwidth: { min: 1, max: 10000 },
  senderRate: { min: 1, max: 10000 },
  queue: { min: 1, max: 1000 },
  packetSize: { min: 64, max: 9000 },
  linkDelay: { min: 0, max: 100 },
  /** Safety cap on (packets × targets) so multi-link runs stay responsive. */
  maxTotalUnits: 50000,
} as const;

export const REPLY_SIZE_BYTES = 64;

export interface PsDevice {
  id: string;
  type: DeviceType;
  name: string;
  x: number;
  y: number;
}

export interface PsLink {
  id: string;
  a: string;
  b: string;
  /** Optional per-link override. Falls back to the global bandwidth. */
  bandwidthMbps?: number;
}

export type TransmissionMode = "unicast" | "multilink";
export type PacketKind = "data" | "reply" | "ghost";

export interface SimConfig {
  mode: TransmissionMode;
  sourceId: string;
  destinationId: string | null;
  packetCount: number;
  bandwidthMbps: number;
  senderRateMbps: number;
  queueCapacity: number;
  packetSizeBytes: number;
  linkDelayMs: number;
  allowRelay: boolean;
  serverReplies: boolean;
  retransmit: boolean;
  maxRetries: number;
}

/** One logical packet (a "unit"): a data packet to one target, or a server reply. */
export interface UnitRec {
  id: number;
  kind: "data" | "reply";
  label: string;
  seq: number;
  srcId: string;
  dstId: string;
  emitT: number;
  attempts: number;
  deliveredT: number | null;
  lostT: number | null;
  replyId?: number;
  replyOf?: number;
}

/** One packet crossing one link in one direction. Times are simulated milliseconds. */
export interface Segment {
  unit: number;
  attempt: number;
  kind: PacketKind;
  linkId: string;
  from: string;
  to: string;
  enqueueT: number;
  txStartT: number;
  txEndT: number;
  arriveT: number;
}

export interface DropRec {
  unit: number;
  attempt: number;
  kind: "data" | "reply";
  deviceId: string;
  linkId: string;
  t: number;
}

export interface RetxRec {
  unit: number;
  attempt: number;
  t: number;
}

export type EventKind =
  | "emit"
  | "forward"
  | "queued"
  | "drop"
  | "deliver"
  | "retransmit"
  | "reply";

export interface SimEvent {
  t: number;
  kind: EventKind;
  text: string;
  unit?: number;
  deviceId?: string;
}

export interface SimResult {
  config: SimConfig;
  targets: string[];
  primaryPath: string[];
  warnings: string[];
  units: UnitRec[];
  segments: Segment[];
  segmentsByUnit: Map<number, Segment[]>;
  drops: DropRec[];
  retransmits: RetxRec[];
  events: SimEvent[];
  eventTimes: number[];
  peakQueueByChannel: Record<string, number>;
  peakQueueByDevice: Record<string, number>;
  ghostCopies: number;
  endT: number;
  totalDataUnits: number;
}

export type RunOutcome = { ok: true; result: SimResult } | { ok: false; error: string };

/* ---------- UI shared types ---------- */
export type Tool =
  | { kind: "select" }
  | { kind: "connect" }
  | { kind: "place"; type: DeviceType };

export type Selection = { kind: "device" | "link"; id: string };
export type ViewCmd = { id: number; type: "in" | "out" | "fit" };
export type RunStatus = "idle" | "playing" | "paused" | "stopped" | "finished";
export type Speed = "slow" | "normal" | "fast";