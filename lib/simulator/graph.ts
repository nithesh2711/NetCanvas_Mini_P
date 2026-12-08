// lib/simulator/graph.ts
// Shared graph helpers used by the workspace, simulation, classifier and guides.
import { DEVICE_META, isEnd } from "./devices";
import { WORLD_H, WORLD_W, type DeviceType, type SimDevice, type SimLink } from "./types";

let counter = 0;
export const makeId = (prefix: string) =>
  `${prefix}-${++counter}-${Math.random().toString(36).slice(2, 6)}`;

export const nextName = (devices: SimDevice[], type: DeviceType): string => {
  const used = new Set(devices.map((d) => d.name.toLowerCase()));
  for (let i = 1; ; i++) {
    const name = `${DEVICE_META[type].label}-${i}`;
    if (!used.has(name.toLowerCase())) return name;
  }
};

/** Returns an error message, or null when the name is acceptable. */
export const validateName = (devices: SimDevice[], id: string, raw: string): string | null => {
  const name = raw.trim();
  if (!name) return "Name can't be empty.";
  if (name.length > 20) return "Use 20 characters or fewer.";
  if (devices.some((d) => d.id !== id && d.name.toLowerCase() === name.toLowerCase()))
    return `"${name}" is already used by another device.`;
  return null;
};

export const clampPoint = (x: number, y: number) => ({
  x: Math.min(WORLD_W - 45, Math.max(45, x)),
  y: Math.min(WORLD_H - 62, Math.max(40, y)),
});

export const linkError = (
  devices: SimDevice[],
  links: SimLink[],
  a: string,
  b: string,
): string | null => {
  if (a === b) return "A device can't be connected to itself.";
  if (!devices.some((d) => d.id === a) || !devices.some((d) => d.id === b)) return "Both devices must exist.";
  if (links.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a)))
    return "These two devices are already connected.";
  return null;
};

export interface Net {
  devices: SimDevice[];
  links: SimLink[];
  byId: Map<string, SimDevice>;
  adj: Map<string, string[]>;
  deg: (id: string) => number;
  ends: SimDevice[];
  infra: SimDevice[];
}

export const buildNet = (devices: SimDevice[], links: SimLink[]): Net => {
  const byId = new Map(devices.map((d) => [d.id, d] as const));
  const adj = new Map<string, string[]>(devices.map((d) => [d.id, []] as const));
  const validLinks: SimLink[] = [];
  const pairs = new Set<string>();
  for (const l of links) {
    if (l.a !== l.b && byId.has(l.a) && byId.has(l.b)) {
      const pair = l.a < l.b ? `${l.a}\0${l.b}` : `${l.b}\0${l.a}`;
      if (pairs.has(pair)) continue;
      pairs.add(pair);
      validLinks.push(l);
      adj.get(l.a)!.push(l.b);
      adj.get(l.b)!.push(l.a);
    }
  }
  return {
    devices,
    links: validLinks,
    byId,
    adj,
    deg: (id) => adj.get(id)?.length ?? 0,
    ends: devices.filter((d) => isEnd(d.type)),
    infra: devices.filter((d) => !isEnd(d.type)),
  };
};

export const names = (ds: SimDevice[]) => ds.map((d) => d.name).join(", ");

/** Next empty-looking spot, used for keyboard placement. */
export const freePosition = (devices: SimDevice[]) => {
  const cands: { x: number; y: number }[] = [];
  for (let gx = 0; gx < 8; gx++)
    for (let gy = 0; gy < 5; gy++) cands.push({ x: 120 + gx * 108, y: 100 + gy * 105 });
  const d2 = (p: { x: number; y: number }) => (p.x - WORLD_W / 2) ** 2 + (p.y - WORLD_H / 2) ** 2;
  cands.sort((a, b) => d2(a) - d2(b));
  return (
    cands.find((c) => devices.every((d) => (d.x - c.x) ** 2 + (d.y - c.y) ** 2 > 80 ** 2)) ?? {
      x: WORLD_W / 2,
      y: WORLD_H / 2,
    }
  );
};
