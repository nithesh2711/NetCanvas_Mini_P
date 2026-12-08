// lib/packet-simulator/graph.ts
import { isEnd } from "@/lib/simulator/devices";
import type { PsDevice, PsLink } from "./types";

export interface Graph {
  dev: Map<string, PsDevice>;
  adj: Map<string, { link: PsLink; other: string }[]>;
  linkBetween: (a: string, b: string) => PsLink | undefined;
  canForward: (id: string) => boolean;
}

export function makeGraph(devices: PsDevice[], links: PsLink[], allowRelay: boolean): Graph {
  const dev = new Map(devices.map((d) => [d.id, d] as const));
  const adj = new Map<string, { link: PsLink; other: string }[]>();
  const between = new Map<string, PsLink>();
  for (const d of devices) adj.set(d.id, []);
  for (const l of links) {
    if (!dev.has(l.a) || !dev.has(l.b)) continue;
    adj.get(l.a)!.push({ link: l, other: l.b });
    adj.get(l.b)!.push({ link: l, other: l.a });
    if (!between.has(`${l.a}|${l.b}`)) between.set(`${l.a}|${l.b}`, l);
    if (!between.has(`${l.b}|${l.a}`)) between.set(`${l.b}|${l.a}`, l);
  }
  return {
    dev,
    adj,
    linkBetween: (a, b) => between.get(`${a}|${b}`),
    canForward: (id) => {
      const d = dev.get(id);
      if (!d) return false;
      return !isEnd(d.type) || allowRelay;
    },
  };
}

/**
 * Shortest path (fewest hops) from `from` to `to`.
 * Intermediate devices must be able to forward: switches, routers and hubs always,
 * end devices only when relay is allowed. Ties are broken by link creation order,
 * so the result is deterministic.
 */
export function findPath(from: string, to: string, g: Graph): string[] | null {
  if (from === to || !g.dev.has(from) || !g.dev.has(to)) return null;
  const prev = new Map<string, string>();
  const seen = new Set<string>([from]);
  const queue: string[] = [from];
  for (let i = 0; i < queue.length; i++) {
    const cur = queue[i];
    if (cur !== from && !g.canForward(cur)) continue;
    for (const { other } of g.adj.get(cur) ?? []) {
      if (seen.has(other)) continue;
      seen.add(other);
      prev.set(other, cur);
      if (other === to) {
        const path = [to];
        let p = cur;
        path.push(p);
        while (p !== from) {
          p = prev.get(p)!;
          path.push(p);
        }
        return path.reverse();
      }
      queue.push(other);
    }
  }
  return null;
}