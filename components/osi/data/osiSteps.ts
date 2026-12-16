import { getLayer } from "./osiLayers";

export type OsiSpec = { type: "unit"; bottom: number } | { type: "bits" };
export type OsiPhase = "encapsulation" | "transmission" | "decapsulation";
export type OsiStep = {
  id: string;
  index: number;
  phase: OsiPhase;
  side: "source" | "medium" | "destination";
  layer: number | null;
  title: string;
  explanation: string;
  change: string;
  input: OsiSpec;
  output: OsiSpec;
  highlightLayer: number | null;
};

export const HEADER_SIZES: Record<number, number> = { 7: 40, 6: 8, 5: 8, 4: 20, 3: 20, 2: 14 };
export const FCS_SIZE = 4;
export const PHASE_LABELS = {
  encapsulation: "Encapsulation (sender)",
  transmission: "Transmission",
  decapsulation: "Decapsulation (receiver)",
};

const encoder = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;

export function getBytes(text: string): number[] {
  if (encoder) return Array.from(encoder.encode(text));
  return Array.from(text).map((character) => character.charCodeAt(0) & 255);
}

export function textToBinary(text: string, maxBytes = 4): string {
  return getBytes(text).slice(0, maxBytes).map((byte) => byte.toString(2).padStart(8, "0")).join(" ");
}

export function checksum(text: string): string {
  let hash = 2166136261;
  for (const character of String(text)) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash.toString(16).padStart(8, "0").toUpperCase();
}

export function pduForBottom(bottom: number): string {
  if (bottom >= 5) return "Data";
  if (bottom === 4) return "Segment";
  if (bottom === 3) return "Packet";
  return "Frame";
}

export function pduName(spec: OsiSpec): string {
  return spec.type === "bits" ? "Bits" : pduForBottom(spec.bottom);
}

export function buildDataUnit(bottom: number) {
  const segments: Array<{ id: string; layer: number | null; kind: "header" | "payload" | "trailer" }> = [];
  if (bottom <= 2) segments.push({ id: "h2", layer: 2, kind: "header" });
  for (let layer = 3; layer <= 7; layer += 1) {
    if (bottom <= layer) segments.push({ id: `h${layer}`, layer, kind: "header" });
  }
  segments.push({ id: "data", layer: null, kind: "payload" });
  if (bottom <= 2) segments.push({ id: "t2", layer: 2, kind: "trailer" });
  return segments;
}

export function unitSize(payloadBytes: number, bottom: number): number {
  let size = payloadBytes;
  for (let layer = 7; layer >= bottom; layer -= 1) if (HEADER_SIZES[layer]) size += HEADER_SIZES[layer];
  if (bottom <= 2) size += FCS_SIZE;
  return size;
}

export function getLayerState(side: "source" | "destination", layer: number, currentStep: number): "idle" | "active" | "done" {
  if (currentStep < 0) return "idle";
  const index = side === "source" ? 7 - layer : 7 + layer;
  if (currentStep === index) return "active";
  return currentStep > index ? "done" : "idle";
}

export type HeaderField = { name: string; value: string };
export type HeaderSection = { id: string; title: string; fields: HeaderField[] };

export function getHeaderSections(layerNumber: number, message: string): HeaderSection[] {
  const text = message || "(empty)";
  const bytes = getBytes(message).length;
  const sum = checksum(text);
  const seq = (parseInt(sum, 16) % 90000) + 1000;
  switch (layerNumber) {
    case 7:
      return [{ id: "h7", title: "Application header (HTTP)", fields: [
        { name: "Method", value: "POST" }, { name: "Resource", value: "/message" },
        { name: "Content-Type", value: "text/plain; charset=utf-8" },
        { name: "Content-Length", value: `${bytes} bytes` },
      ] }];
    case 6:
      return [{ id: "h6", title: "Presentation header", fields: [
        { name: "Character encoding", value: "UTF-8" }, { name: "Compression", value: "None" },
        { name: "Encryption", value: "TLS 1.3 (AES-256-GCM)" },
      ] }];
    case 5:
      return [{ id: "h5", title: "Session header", fields: [
        { name: "Session ID", value: `0x${sum.slice(0, 4)}` }, { name: "Dialogue mode", value: "Full-duplex" },
        { name: "Checkpoint", value: "1" }, { name: "State", value: "ESTABLISHED" },
      ] }];
    case 4:
      return [{ id: "h4", title: "TCP header", fields: [
        { name: "Source port", value: "49152" }, { name: "Destination port", value: "80" },
        { name: "Sequence number", value: String(seq) }, { name: "Acknowledgement number", value: "5001" },
        { name: "Flags", value: "PSH, ACK" }, { name: "Window size", value: "64240" },
        { name: "Checksum", value: `0x${sum.slice(0, 4)}` },
      ] }];
    case 3:
      return [{ id: "h3", title: "IPv4 header", fields: [
        { name: "Source IP", value: "192.168.1.10" }, { name: "Destination IP", value: "192.168.1.20" },
        { name: "TTL", value: "64" }, { name: "Protocol", value: "6 (TCP)" },
        { name: "Total length", value: `${unitSize(bytes, 3)} bytes` },
      ] }];
    case 2:
      return [
        { id: "h2", title: "Ethernet frame header", fields: [
          { name: "Destination MAC", value: "AA:BB:CC:00:00:02" },
          { name: "Source MAC", value: "AA:BB:CC:00:00:01" },
          { name: "EtherType", value: "0x0800 (IPv4)" },
        ] },
        { id: "t2", title: "Ethernet frame trailer", fields: [
          { name: "FCS (CRC-32)", value: `0x${sum}` }, { name: "Frame size", value: `${unitSize(bytes, 2)} bytes` },
        ] },
      ];
    default:
      return [{ id: "phy", title: "Physical signal (no header)", fields: [
        { name: "Encoding", value: "Line coding" }, { name: "Medium", value: "Twisted pair, fibre or radio" },
        { name: "Bits transmitted", value: String(unitSize(bytes, 2) * 8) },
        { name: "First bits", value: textToBinary(message, 3) || "—" },
      ] }];
  }
}

function buildOsiSteps(): OsiStep[] {
  const steps: OsiStep[] = [];
  for (let layer = 7; layer >= 1; layer -= 1) {
    const info = getLayer(layer);
    steps.push({
      id: `enc-${layer}`, index: steps.length, phase: "encapsulation", side: "source", layer,
      title: `Layer ${layer} · ${info.name}`, explanation: info.encapsulationNote,
      change: layer === 1 ? "No header is added. The frame is converted into bits." : `Adds the ${info.headerName}${layer === 2 ? " and the FCS trailer" : "."}`,
      input: { type: "unit", bottom: layer === 1 ? 2 : layer + 1 },
      output: layer === 1 ? { type: "bits" } : { type: "unit", bottom: layer },
      highlightLayer: layer === 1 ? null : layer,
    });
  }
  steps.push({
    id: "tx", index: steps.length, phase: "transmission", side: "medium", layer: null,
    title: "Physical transmission",
    explanation: "The bits travel across the physical medium from Computer A to Computer B.",
    change: "The bit stream is unchanged while in transit.",
    input: { type: "bits" }, output: { type: "bits" }, highlightLayer: null,
  });
  for (let layer = 1; layer <= 7; layer += 1) {
    const info = getLayer(layer);
    steps.push({
      id: `dec-${layer}`, index: steps.length, phase: "decapsulation", side: "destination", layer,
      title: `Layer ${layer} · ${info.name}`, explanation: info.decapsulationNote,
      change: layer === 1 ? "The signal is converted back into bits and the frame is rebuilt." : `Removes the ${info.headerName}${layer === 2 ? " and verifies / removes the FCS trailer" : "."}`,
      input: layer === 1 ? { type: "bits" } : { type: "unit", bottom: layer },
      output: { type: "unit", bottom: layer + 1 }, highlightLayer: layer === 1 ? null : layer,
    });
  }
  return steps;
}

export const OSI_STEPS = buildOsiSteps();
export const TOTAL_STEPS = OSI_STEPS.length;
export const PHASE_LABELS_TYPED = PHASE_LABELS;
