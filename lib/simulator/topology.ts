// lib/simulator/topology.ts
// Graph-based topology identification. Uses only device types and links,
// never positions, so moving a device cannot change the result.
import { isEnd } from "./devices";
import { buildNet, names, type Net } from "./graph";
import type { SimDevice, SimLink } from "./types";

export type TopologyKind =
  | "empty"
  | "point-to-point"
  | "star"
  | "bus"
  | "ring"
  | "mesh"
  | "tree"
  | "hybrid"
  | "incomplete"
  | "custom";

export interface TopologyResult {
  kind: TopologyKind;
  /** e.g. "Star Topology" or "Incomplete Network" */
  label: string;
  /** one-line explanation of why */
  summary: string;
  /** extra reasoning, missing pieces, overlaps */
  details: string[];
  /** other topologies that also describe the same graph */
  also: TopologyKind[];
}

const LABELS: Record<TopologyKind, string> = {
  empty: "No network yet",
  "point-to-point": "Point-to-Point",
  star: "Star Topology",
  bus: "Bus Topology",
  ring: "Ring Topology",
  mesh: "Mesh Topology",
  tree: "Tree Topology",
  hybrid: "Hybrid Topology",
  incomplete: "Incomplete Network",
  custom: "Custom / Unclassified Network",
};

const res = (kind: TopologyKind, summary: string, details: string[] = [], also: TopologyKind[] = []): TopologyResult => ({
  kind,
  label: LABELS[kind],
  summary,
  details,
  also,
});

const typeName = (d: SimDevice) => d.type.charAt(0).toUpperCase() + d.type.slice(1);

/** Classify one connected component. */
function classifyConnected(sub: Net): TopologyResult {
  const nodes = sub.devices;
  const n = nodes.length;
  const m = sub.links.length;
  const deg = sub.deg;

  if (n === 2) return res("point-to-point", `${nodes[0].name} and ${nodes[1].name} are directly connected.`);

  // ---------- acyclic (tree-shaped) graphs ----------
  if (m === n - 1) {
    const internal = nodes.filter((d) => deg(d.id) >= 2);
    const leaves = nodes.filter((d) => deg(d.id) === 1);
    const endLeaves = leaves.filter((d) => isEnd(d.type));
    const endInternal = internal.filter((d) => isEnd(d.type));

    if (endInternal.length) {
      return res(
        "custom",
        `${names(endInternal)} ${endInternal.length > 1 ? "are end devices that link" : "is an end device that links"} to more than one device.`,
        [
          "End devices normally have a single link, to a switch, hub or router.",
          "Chains of end devices (daisy-chains) aren't one of the supported topologies.",
        ],
      );
    }

    if (internal.length === 1) {
      const c = internal[0];
      if (leaves.length >= 3)
        return res("star", `All ${leaves.length} devices connect directly to the central ${typeName(c)}, ${c.name}.`, [
          "No device links to another device except through the centre.",
        ]);
      return res(
        "incomplete",
        `${c.name} has only ${leaves.length} devices attached.`,
        [`A star needs at least 3 devices around the centre. Add ${3 - leaves.length} more and connect them to ${c.name}.`],
      );
    }

    // ≥2 internal devices, all switches/hubs/routers
    const internalIds = new Set(internal.map((d) => d.id));
    const internalNeighbours = (d: SimDevice) => (sub.adj.get(d.id) ?? []).filter((x) => internalIds.has(x)).length;
    const hubsOnly = internal.every((d) => d.type === "hub");
    const isPath = internal.every((d) => internalNeighbours(d) <= 2);

    if (hubsOnly && isPath) {
      if (internal.length >= 3 && endLeaves.length >= 3)
        return res(
          "bus",
          `The hubs ${names(internal)} form a single shared backbone, and ${endLeaves.length} end devices tap into it.`,
          ["A hub repeats traffic on every port, so all devices share the same medium, like a bus."],
        );
      return res("incomplete", "A hub chain has been started.", [
        "A bus needs at least 3 hubs in a straight line on the backbone, with at least 3 end devices attached.",
        "For a hierarchical layout, use a Switch or Router as the top device to build a tree instead.",
      ]);
    }

    const starCenters = internal.filter(
      (d) => !isEnd(d.type) && (sub.adj.get(d.id) ?? []).filter((id) => isEnd(sub.byId.get(id)!.type)).length >= 2,
    );
    if (starCenters.length >= 2) {
      return res(
        "hybrid",
        `Multiple star networks around ${names(starCenters)} are interconnected.`,
        ["This combines star branches with links between their central switches or routers."],
      );
    }

    if (endLeaves.length >= 3)
      return res(
        "tree",
        `Devices branch out in layers: ${names(internal)} connect downward to ${endLeaves.length} end devices.`,
        ["There are no loops, and each device has exactly one path up to the top of the hierarchy."],
        [],
      );
    return res("incomplete", "A hierarchy has been started.", [
      `A tree needs at least 3 end devices attached to the switches/routers. You have ${endLeaves.length}.`,
    ]);
  }

  // ---------- graphs containing at least one cycle ----------
  // The 2-core is what's left after repeatedly removing devices with ≤1 link.
  const degLeft = new Map(nodes.map((d) => [d.id, deg(d.id)] as const));
  const removed = new Set<string>();
  const stack = nodes.filter((d) => deg(d.id) <= 1).map((d) => d.id);
  while (stack.length) {
    const id = stack.pop()!;
    if (removed.has(id)) continue;
    removed.add(id);
    for (const nb of sub.adj.get(id) ?? []) {
      if (removed.has(nb)) continue;
      degLeft.set(nb, degLeft.get(nb)! - 1);
      if (degLeft.get(nb)! <= 1) stack.push(nb);
    }
  }
  const core = nodes.filter((d) => !removed.has(d.id));
  const pendants = nodes.filter((d) => removed.has(d.id));

  if (pendants.length === 0) {
    const allDeg2 = nodes.every((d) => deg(d.id) === 2);
    const complete = m === (n * (n - 1)) / 2;
    if (allDeg2) {
      return n === 3
        ? res("ring", "The 3 devices form a closed loop; each connects to exactly two neighbours.", [
            "A triangle is also a full mesh: every device links to every other one. Both descriptions are correct.",
          ], ["mesh"])
        : res("ring", `The ${n} devices form one closed loop; each connects to exactly two neighbours.`);
    }
    if (n >= 4 && complete)
      return res("mesh", `Full mesh: all ${n} devices are directly linked to every other device (${m} links).`);
    return res(
      "mesh",
      `Partial mesh: every device has at least two links and there are ${m} links across ${n} devices, giving several alternative paths.`,
      [`A full mesh of ${n} devices would need ${(n * (n - 1)) / 2} links.`],
    );
  }

  const coreIds = new Set(core.map((d) => d.id));
  const coreDeg = (d: SimDevice) => (sub.adj.get(d.id) ?? []).filter((x) => coreIds.has(x)).length;
  const coreIsRing = core.every((d) => coreDeg(d) === 2);
  const attachedEnds = pendants.filter(
    (d) => isEnd(d.type) && deg(d.id) === 1 && !isEnd(sub.byId.get((sub.adj.get(d.id) ?? [])[0])!.type),
  );

  if (core.length >= 3 && attachedEnds.length >= 2) {
    return res(
      "hybrid",
      `A ${coreIsRing ? "ring" : "mesh"} core (${names(core)}) has star-style branches of end devices.`,
      [
        `This combines two structures: a ${coreIsRing ? "ring" : "partial mesh"} of connecting devices and stars of end devices around them.`,
      ],
    );
  }
  return res("incomplete", `A ${coreIsRing ? "closed loop" : "meshed core"} exists, but it isn't a finished topology yet.`, [
    "To make a hybrid, attach at least 2 end devices to the switches, hubs or routers in the loop.",
  ]);
}

export function classifyTopology(devices: SimDevice[], links: SimLink[]): TopologyResult {
  const full = buildNet(devices, links);
  const n = devices.length;
  if (n === 0)
    return res("empty", "No devices added yet. Select a device from the palette to get started.");
  if (n === 1)
    return res("incomplete", `Only ${devices[0].name} is on the workspace.`, ["Add more devices and connect them."]);

  // connected components
  const seen = new Set<string>();
  const comps: SimDevice[][] = [];
  for (const d of devices) {
    if (seen.has(d.id)) continue;
    const comp: SimDevice[] = [];
    const q = [d.id];
    seen.add(d.id);
    while (q.length) {
      const u = q.shift()!;
      comp.push(full.byId.get(u)!);
      for (const v of full.adj.get(u) ?? [])
        if (!seen.has(v)) {
          seen.add(v);
          q.push(v);
        }
    }
    comps.push(comp);
  }

  const sub = (comp: SimDevice[]) => {
    const ids = new Set(comp.map((c) => c.id));
    return buildNet(comp, links.filter((l) => ids.has(l.a) && ids.has(l.b)));
  };

  if (comps.length === 1) return classifyConnected(sub(comps[0]));

  const main = [...comps].sort((a, b) => b.length - a.length)[0];
  const rest = devices.filter((d) => !main.includes(d));
  const isolated = rest.filter((d) => full.deg(d.id) === 0);
  const details: string[] = [];
  if (main.length >= 2) {
    const part = classifyConnected(sub(main));
    details.push(`The connected part (${main.length} devices) currently looks like: ${part.label}. ${part.summary}`);
  }
  details.push("Connect the separate parts together, or remove the extra devices.");
  return res(
    "incomplete",
    isolated.length === rest.length
      ? `${names(rest)} ${rest.length > 1 ? "are" : "is"} not connected to the rest of the network.`
      : `The workspace contains ${comps.length} separate groups of devices.`,
    details,
  );
}
