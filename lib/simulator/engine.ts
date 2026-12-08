// Simplified, educational packet-forwarding model built from the real links.
// It does not implement Ethernet frames, ARP, IP addressing or routing protocols.
import { isEnd } from "./devices";
import { buildNet, type Net } from "./graph";
import type { SimDevice, SimLink } from "./types";

export type HopKind = "main" | "flood" | "reply";
export type TransmissionMode = "unicast" | "fanout";

export interface Hop {
  from: string;
  to: string;
  linkId: string;
  kind: HopKind;
  packetId: string;
  branchId: string;
}

/** One stage = every packet movement that happens at the same time. */
export interface Stage {
  hops: Hop[];
  label: string;
  start: string[];
  end: string[];
  delivers?: boolean;
  deliveryCount?: number;
}

export interface Plan {
  id: string;
  mode: TransmissionMode;
  srcId: string;
  dstId: string;
  path: string[];
  stages: Stage[];
  hopCount: number;
  created: string;
  failures: string[];
}

export type PlanResult = { ok: true; plan: Plan } | { ok: false; reason: string };

const fail = (reason: string): PlanResult => ({ ok: false, reason });

function neighborsByName(net: Net, id: string): string[] {
  return [...(net.adj.get(id) ?? [])].sort((a, b) => {
    const aName = net.byId.get(a)?.name ?? a;
    const bName = net.byId.get(b)?.name ?? b;
    return aName.localeCompare(bName) || a.localeCompare(b);
  });
}

function bfs(net: Net, src: string, dst: string, relayEndDevices: boolean): string[] | null {
  const parent = new Map<string, string | null>([[src, null]]);
  const queue = [src];
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];
    if (current === dst) break;
    const device = net.byId.get(current)!;
    if (current !== src && !relayEndDevices && isEnd(device.type)) continue;
    for (const neighbor of neighborsByName(net, current)) {
      if (!parent.has(neighbor)) {
        parent.set(neighbor, current);
        queue.push(neighbor);
      }
    }
  }
  if (!parent.has(dst)) return null;
  const path: string[] = [];
  for (let current: string | null = dst; current; current = parent.get(current) ?? null)
    path.unshift(current);
  return path;
}

function linkIds(links: SimLink[]): Map<string, string> {
  const result = new Map<string, string>();
  for (const link of links) {
    result.set(`${link.a}|${link.b}`, link.id);
    result.set(`${link.b}|${link.a}`, link.id);
  }
  return result;
}

function makeHop(
  packetId: string,
  from: string,
  to: string,
  linkId: string,
  kind: HopKind,
): Hop {
  return { from, to, linkId, kind, packetId, branchId: `${from}>${to}` };
}

function fanoutPlan(
  net: Net,
  src: SimDevice,
  dst: SimDevice,
  links: SimLink[],
  packetId: string,
  relayEndDevices: boolean,
): PlanResult {
  const linkOf = linkIds(links);
  const visited = new Set([src.id]);
  let frontier = [src.id];
  const stages: Stage[] = [];
  let wave = 0;

  while (frontier.length > 0) {
    const hops: Hop[] = [];
    const start: string[] = [];
    const end: string[] = [];
    let deliveryCount = 0;
    const next: string[] = [];

    for (const fromId of frontier) {
      const from = net.byId.get(fromId)!;
      if (fromId !== src.id && isEnd(from.type) && !relayEndDevices) continue;
      if (fromId === src.id) start.push(`${src.name} sends broadcast copies over every connected link.`);
      else start.push(`${from.name} forwards broadcast copies over its unvisited links.`);

      for (const toId of neighborsByName(net, fromId)) {
        if (visited.has(toId)) continue;
        const linkId = linkOf.get(`${fromId}|${toId}`);
        if (!linkId) continue;
        visited.add(toId);
        next.push(toId);
        hops.push(makeHop(packetId, fromId, toId, linkId, "flood"));
        const to = net.byId.get(toId)!;
        if (isEnd(to.type)) {
          deliveryCount++;
          end.push(
            toId === dst.id
              ? `Selected destination ${to.name} received a broadcast copy.`
              : `${to.name} received a broadcast copy (not the selected destination).`,
          );
        } else {
          end.push(`${to.name} received a broadcast copy and will forward it on the next wave.`);
        }
      }
    }

    if (hops.length > 0) {
      wave++;
      stages.push({
        hops,
        label: `Broadcast wave ${wave}`,
        start,
        end,
        deliveryCount,
      });
    }
    frontier = next;
  }

  if (stages.length === 0) return fail(`Transmission failed: ${src.name} has no connections.`);

  const failures = visited.has(dst.id)
    ? []
    : [
        relayEndDevices
          ? `Selected destination ${dst.name} is not connected to ${src.name}'s network.`
          : `Selected destination ${dst.name} is unreachable because an intermediate end device cannot relay. Enable educational end-device relay to continue through it.`,
      ];
  const path = bfs(net, src.id, dst.id, relayEndDevices) ?? [src.id];
  const hopCount = stages.reduce((count, stage) => count + stage.hops.length, 0);

  return {
    ok: true,
    plan: {
      id: packetId,
      mode: "fanout",
      srcId: src.id,
      dstId: dst.id,
      path,
      stages,
      hopCount,
      created: `Broadcast/fan-out demonstration started at ${src.name}. Copies follow connected links; this is not a normal unicast transmission.`,
      failures,
    },
  };
}

export function planTransmission(
  devices: SimDevice[],
  links: SimLink[],
  srcId: string,
  dstId: string,
  opts: { reply: boolean; mode?: TransmissionMode; relayEndDevices?: boolean; packetId?: string },
): PlanResult {
  const net = buildNet(devices, links);
  const src = net.byId.get(srcId);
  const dst = net.byId.get(dstId);
  if (!src || !dst) return fail("Choose a source and a destination device.");
  if (src.id === dst.id) return fail("Source and destination must be different devices.");
  if (!isEnd(src.type) || !isEnd(dst.type))
    return fail("Packets are sent between end devices (PC, Laptop or Server).");

  const mode = opts.mode ?? "unicast";
  const relayEndDevices = opts.relayEndDevices ?? false;
  const packetId = opts.packetId ?? "packet-1";
  if (mode === "fanout")
    return fanoutPlan(net, src, dst, links, packetId, relayEndDevices);

  const path = bfs(net, src.id, dst.id, relayEndDevices);
  if (!path) {
    if (net.deg(src.id) === 0)
      return fail(`Transmission failed: ${src.name} has no connections.`);
    if (net.deg(dst.id) === 0)
      return fail(`Transmission failed: ${dst.name} has no connections.`);
    if (!relayEndDevices && bfs(net, src.id, dst.id, true))
      return fail(
        "Transmission failed: the only route passes through an end device. Enable educational end-device relay to allow PCs, laptops and servers to forward packets in this simulation.",
      );
    return fail(`Transmission failed: no valid path from ${src.name} to ${dst.name}. A connection is missing.`);
  }

  const linkOf = linkIds(links);
  const leg = (route: string[], reply: boolean): Stage[] => {
    const noun = reply ? "Reply" : "Packet";
    const stages: Stage[] = [];
    for (let i = 0; i < route.length - 1; i++) {
      const from = net.byId.get(route[i])!;
      const to = net.byId.get(route[i + 1])!;
      const linkId = linkOf.get(`${from.id}|${to.id}`);
      if (!linkId) return [];
      const hops: Hop[] = [makeHop(packetId, from.id, to.id, linkId, reply ? "reply" : "main")];
      const start: string[] = [];
      const end: string[] = [];
      const last = i === route.length - 2;

      if (i === 0) {
        if (reply) start.push(`${from.name} created a reply.`);
        start.push(`${from.name} sends the ${noun.toLowerCase()} toward ${to.name}.`);
      } else if (isEnd(from.type)) {
        start.push(`${from.name} (educational end-device relay) forwards the ${noun.toLowerCase()} toward ${to.name}.`);
      } else if (from.type === "hub") {
        start.push(`${from.name} (hub on the shared backbone) repeats the ${noun.toLowerCase()} on every other port.`);
        for (const neighbor of neighborsByName(net, from.id)) {
          if (neighbor === route[i - 1] || neighbor === to.id) continue;
          const neighborLink = linkOf.get(`${from.id}|${neighbor}`);
          if (!neighborLink) continue;
          const device = net.byId.get(neighbor)!;
          hops.push(makeHop(packetId, from.id, neighbor, neighborLink, "flood"));
          end.push(
            isEnd(device.type)
              ? `${device.name} observed a shared-backbone copy (not the selected destination).`
              : `${device.name} observed a copy; the selected route continues on the backbone.`,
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
      stages.push({
        hops,
        label: `${from.name} → ${to.name}`,
        start,
        end,
        delivers: !reply && last,
        deliveryCount: !reply && last ? 1 : 0,
      });
    }
    return stages;
  };

  const stages = leg(path, false);
  if (stages.length !== path.length - 1)
    return fail(`Transmission failed: a link on the route from ${src.name} to ${dst.name} is missing.`);
  if (opts.reply && dst.type === "server") stages.push(...leg([...path].reverse(), true));
  const hopCount = stages.reduce((count, stage) => count + stage.hops.length, 0);

  return {
    ok: true,
    plan: {
      id: packetId,
      mode: "unicast",
      srcId: src.id,
      dstId: dst.id,
      path,
      stages,
      hopCount,
      created: `Packet created at ${src.name} for ${dst.name}.`,
      failures: [],
    },
  };
}
