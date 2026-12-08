// lib/packet-simulator/validation.ts
import { LIMITS } from "./types";

export type FieldResult = { ok: true; value: number } | { ok: false; message: string };

interface Spec {
  label: string;
  min: number;
  max: number;
  unit?: string;
  integer?: boolean;
}

const fmt = (n: number) => n.toLocaleString("en-US");

/**
 * Strict numeric validation. Never substitutes a default for bad input.
 */
export function validateNumber(raw: string, spec: Spec): FieldResult {
  const { label, min, max, unit, integer } = spec;
  const u = unit ? ` ${unit}` : "";
  const range = `Valid range: ${fmt(min)}–${fmt(max)}${u}.`;

  if (raw.trim() === "") {
    return { ok: false, message: `${label} is required. ${range}` };
  }
  const text = raw.trim();
  if (!/^-?\d+(\.\d+)?$/.test(text)) {
    return {
      ok: false,
      message: `Invalid input: ${label} must be a plain number (no letters or symbols). ${range}`,
    };
  }
  if (text.startsWith("-")) {
    return { ok: false, message: `Invalid value: ${label} cannot be negative. ${range}` };
  }
  const value = Number(text);
  if (integer && !Number.isInteger(value)) {
    return { ok: false, message: `Invalid value: ${label} must be a whole number. ${range}` };
  }
  if (value < min) {
    return {
      ok: false,
      message: `Too low: the minimum allowed ${label.toLowerCase()} is ${fmt(min)}${u}. ${range}`,
    };
  }
  if (value > max) {
    return {
      ok: false,
      message: `Too high: the maximum allowed ${label.toLowerCase()} is ${fmt(max)}${u}. ${range}`,
    };
  }
  return { ok: true, value };
}

export type FieldKey =
  | "packetText"
  | "bandwidthText"
  | "senderText"
  | "queueText"
  | "sizeText"
  | "delayText";

export const FIELD_KEYS: FieldKey[] = [
  "packetText",
  "bandwidthText",
  "senderText",
  "queueText",
  "sizeText",
  "delayText",
];

export const FIELD_SPECS: Record<FieldKey, Spec> = {
  packetText: {
    label: "Packet count",
    min: LIMITS.packets.min,
    max: LIMITS.packets.max,
    unit: "packets",
    integer: true,
  },
  bandwidthText: {
    label: "Bandwidth",
    min: LIMITS.bandwidth.min,
    max: LIMITS.bandwidth.max,
    unit: "Mbps",
  },
  senderText: {
    label: "Sender rate",
    min: LIMITS.senderRate.min,
    max: LIMITS.senderRate.max,
    unit: "Mbps",
  },
  queueText: {
    label: "Queue capacity",
    min: LIMITS.queue.min,
    max: LIMITS.queue.max,
    unit: "packets",
    integer: true,
  },
  sizeText: {
    label: "Packet size",
    min: LIMITS.packetSize.min,
    max: LIMITS.packetSize.max,
    unit: "bytes",
    integer: true,
  },
  delayText: {
    label: "Link delay",
    min: LIMITS.linkDelay.min,
    max: LIMITS.linkDelay.max,
    unit: "ms",
  },
};