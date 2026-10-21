// lib/simulator/engine.ts
// Simplified, educational packet-forwarding model.
//  - the path is found with breadth-first search over the real links
//  - only switches, hubs and routers can forward; end devices never relay
//  - hubs repeat the packet on every other port (flood copies stop after one hop)
// It does NOT implement Ethernet frames, ARP, IP addressing or routing protocols.
import { isEnd } from "./devices";
import { buildNet, type Net } from "./graph";
import type { SimDevice, SimLink } from "./types";

export type HopKind = "main" | "flood" | "reply";

export interface Hop {
  from: string;
  to: string;
  linkId: string;
  kind: HopKind;
}

/** One stage = every packet movement that happens at the same time. */
export interface Stage {
  hops: Hop[];
  label: string; // e.g. "PC-1 → Switch-1"
  start: string[]; // log lines when the stage begins
  end: string[]; // log lines when the stage finishes
  delivers?: boolean; // the request reaches its destination at the end of this stage
}

export interface Plan {
  path: string[];
  stages: Stage[];
  created: string;
}

export type PlanResult = { ok: true; plan: Plan } | { ok: false; reason: string };

const fail = (reason: string): PlanResult => ({ ok: false, reason });

function bfs(net: Net, src: string, dst: string, allowEndTransit: boolean): string[] | null {
  const parent = new Map<string, string | null>([[src, null]]);
  const queue = [src];
  while (queue.length) {
    const u = queue.shift()!;
    if (u === dst) break;
    const dev = net.byId.get(u)!;
    if (u !== src && !allowEndTransit && isEnd(dev.type)) continue; // end devices don't forward
    for (const v of net.adj.get(u) ?? []) {
      if (!parent.has(v)) {
        parent.set(v, u);
        queue.push(v);
      }
    }
  }
  if (!parent.has(dst)) return null;
  const path: string[] = [];
  for (let cur: string | null = dst; cur; cur = parent.get(cur) ?? null) path.unshift(cur);
  return path;
}

export function planTransmission(
  devices: SimDevice[],
  links: SimLink[],
  srcId: string,
  dstId: string,
  opts: { reply: boolean },
): PlanResult {
  const net = buildNet(devices, links);
  const src = net.byId.get(srcId);
  const dst = net.byId.get(dstId);
  if (!src || !dst) return fail("Choose a source and a destination device.");
  if (src.id === dst.id) return fail("Source and destination must be different devices.");
  if (!isEnd(src.type) || !isEnd(dst.type))
    return fail("Packets are sent between end devices (PC, Laptop or Server).");

  const linkOf = new Map<string, string>();
  for (const l of links) {
    linkOf.set(`${l.a}|${l.b}`, l.id);
    linkOf.set(`${l.b}|${l.a}`, l.id);
  }

  const path = bfs(net, src.id, dst.id, false);
  if (!path) {
    if (net.deg(src.id) === 0)
      return fail(`Transmission failed: ${src.name} has no connections.`);
    if (net.deg(dst.id) === 0)
      return fail(`Transmission failed: ${dst.name} has no connections.`);
    if (bfs(net, src.id, dst.id, true))
      return fail(
        "Transmission failed: the only route passes through an end device, and PCs, laptops and servers don't forward packets. Connect through a switch, hub or router.",
      );
    return fail(`Transmission failed: no valid path from ${src.name} to ${dst.name}. A connection is missing.`);
  }

  const leg = (p: string[], reply: boolean): Stage[] => {
    const noun = reply ? "Reply" : "Packet";
    const out: Stage[] = [];
    for (let i = 0; i < p.length - 1; i++) {
      const from = net.byId.get(p[i])!;
      const to = net.byId.get(p[i + 1])!;
      const hops: Hop[] = [
        { from: from.id, to: to.id, linkId: linkOf.get(`${from.id}|${to.id}`)!, kind: reply ? "reply" : "main" },
      ];
      const start: string[] = [];
      const end: string[] = [];
      const last = i === p.length - 2;

      if (i === 0) {
        if (reply) start.push(`${from.name} created a reply.`);
        start.push(`${from.name} sends the ${noun.toLowerCase()} toward ${to.name}.`);
      } else if (from.type === "hub") {
        start.push(`${from.name} (hub) repeats the ${noun.toLowerCase()} on every other port.`);
        for (const n of net.adj.get(from.id) ?? []) {
          if (n === p[i - 1] || n === to.id) continue;
          const nd = net.byId.get(n)!;
          hops.push({ from: from.id, to: n, linkId: linkOf.get(`${from.id}|${n}`)!, kind: "flood" });
          end.push(
            isEnd(nd.type)
              ? `${nd.name} received a copy and ignored it (not the destination).`
              : `${nd.name} received a copy (not forwarded further in this simplified model).`,
          );
        }
      } else if (from.type === "router") {
        start.push(`${from.name} routes the ${noun.toLowerCase()} toward ${to.name}.`);
      } else {
        start.push(`${from.name} forwards the ${noun.toLowerCase()} toward ${to.name}.`);
      }

      end.unshift(
        last
          ? reply
            ? `Reply received by ${to.name}.`
            : `Packet delivered to ${to.name}.`
          : `${noun} received by ${to.name}.`,
      );
      out.push({ hops, label: `${from.name} → ${to.name}`, start, end, delivers: !reply && last });
    }
    return out;
  };

  const stages = leg(path, false);
  if (opts.reply && dst.type === "server") stages.push(...leg([...path].reverse(), true));

  return { ok: true, plan: { path, stages, created: `Packet created at ${src.name} for ${dst.name}.` } };
}
