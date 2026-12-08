// lib/packet-simulator/example.ts
import type { PsDevice, PsLink } from "./types";

/**
 * A small LAN with a deliberate bottleneck: the Router → Server link is 100 Mbps,
 * slower than the other links, so a queue builds at the router.
 */
export function buildExample(makeId: () => string): {
  devices: PsDevice[];
  links: PsLink[];
  sourceId: string;
  destinationId: string;
} {
  const pc: PsDevice = { id: makeId(), type: "pc", name: "PC-1", x: 140, y: 140 };
  const laptop: PsDevice = { id: makeId(), type: "laptop", name: "Laptop-1", x: 140, y: 340 };
  const sw: PsDevice = { id: makeId(), type: "switch", name: "Switch-1", x: 380, y: 240 };
  const router: PsDevice = { id: makeId(), type: "router", name: "Router-1", x: 620, y: 240 };
  const server: PsDevice = { id: makeId(), type: "server", name: "Server-1", x: 860, y: 240 };
  const links: PsLink[] = [
    { id: makeId(), a: pc.id, b: sw.id },
    { id: makeId(), a: laptop.id, b: sw.id },
    { id: makeId(), a: sw.id, b: router.id },
    { id: makeId(), a: router.id, b: server.id, bandwidthMbps: 100 },
  ];
  return {
    devices: [pc, laptop, sw, router, server],
    links,
    sourceId: pc.id,
    destinationId: server.id,
  };
}