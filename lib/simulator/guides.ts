// lib/simulator/guides.ts
// Step-by-step guides. A step is "done" only when the REAL network satisfies it;
// clicking or placing something is never enough on its own.
import { names, type Net } from "./graph";
import type { TopologyKind, TopologyResult } from "./topology";
import type { DeviceType, SimDevice } from "./types";

export type GuideId = Extract<TopologyKind, "star" | "bus" | "ring" | "mesh" | "tree" | "hybrid">;

export interface StepStatus {
  done: boolean;
  problems: string[];
}

export interface GuideStep {
  title: string;
  instruction: string;
  hint: string;
  highlight?: { palette?: DeviceType[]; connect?: boolean };
  check: (net: Net, topo: TopologyResult) => StepStatus;
}

export interface Guide {
  id: GuideId;
  name: string;
  intro: string;
  steps: GuideStep[];
}

const ok = (done: boolean, problems: string[] = []): StepStatus => ({ done: done && problems.length === 0, problems });
const countOf = (net: Net, ...types: DeviceType[]) => net.devices.filter((d) => types.includes(d.type));

/** Stats for the sub-graph made only of `ids`. */
function induced(net: Net, ids: SimDevice[]) {
  const set = new Set(ids.map((d) => d.id));
  const edges = net.links.filter((l) => set.has(l.a) && set.has(l.b));
  const adj = new Map(ids.map((d) => [d.id, [] as string[]] as const));
  edges.forEach((l) => {
    adj.get(l.a)!.push(l.b);
    adj.get(l.b)!.push(l.a);
  });
  const seen = new Set<string>();
  let components = 0;
  for (const d of ids) {
    if (seen.has(d.id)) continue;
    components++;
    const q = [d.id];
    seen.add(d.id);
    while (q.length)
      for (const v of adj.get(q.shift()!)!)
        if (!seen.has(v)) {
          seen.add(v);
          q.push(v);
        }
  }
  return { edges, adj, components, degOf: (id: string) => adj.get(id)?.length ?? 0 };
}

const endToEndLinks = (net: Net) =>
  net.links
    .filter((l) => net.ends.some((d) => d.id === l.a) && net.ends.some((d) => d.id === l.b))
    .map((l) => `${net.byId.get(l.a)!.name} ↔ ${net.byId.get(l.b)!.name} links two end devices directly.`);

const validate = (kind: TopologyKind) => (_: Net, topo: TopologyResult): StepStatus => {
  if (topo.kind === kind || topo.also.includes(kind)) return ok(true);
  return ok(false, [`The network is currently identified as: ${topo.label}. ${topo.summary}`, ...topo.details.slice(0, 2)]);
};

/** every end device must have exactly one link, going to a device accepted by `target` */
function endsHaveSingleUplink(net: Net, target: (d: SimDevice) => boolean, targetLabel: string): string[] {
  const problems: string[] = [];
  for (const e of net.ends) {
    const nbrs = (net.adj.get(e.id) ?? []).map((id) => net.byId.get(id)!);
    if (nbrs.length === 0) problems.push(`${e.name} isn't connected yet.`);
    else if (nbrs.length > 1) problems.push(`${e.name} has ${nbrs.length} links; it should have only one, to a ${targetLabel}.`);
    else if (!target(nbrs[0])) problems.push(`${e.name} is connected to ${nbrs[0].name}; connect it to a ${targetLabel} instead.`);
  }
  return problems;
}

// ---------------------------------------------------------------- Star
const star: Guide = {
  id: "star",
  name: "Star",
  intro: "One central switch with every device connected directly to it.",
  steps: [
    {
      title: "Add a central switch",
      instruction: "Select the Switch icon from the device palette and place it near the centre of the workspace.",
      hint: "Click Switch in the palette, then click the middle of the workspace.",
      highlight: { palette: ["switch"] },
      check: (net) => {
        const c = net.infra.length;
        return ok(c === 1, c === 0 ? ["No central device yet."] : c > 1 ? [`A star has one central device, but there are ${c} (${names(net.infra)}).`] : []);
      },
    },
    {
      title: "Add end devices",
      instruction: "Place at least 3 PCs, laptops or servers around the switch.",
      hint: "Pick PC, Laptop or Server in the palette and click the workspace for each one.",
      highlight: { palette: ["pc", "laptop", "server"] },
      check: (net) => ok(net.ends.length >= 3, net.ends.length < 3 ? [`${net.ends.length} of 3 end devices added.`] : []),
    },
    {
      title: "Connect devices to the switch",
      instruction: "Choose the Connect tool, then click an end device and the central switch. Repeat for every end device.",
      hint: "With Connect selected: click PC-1, then Switch-1. Do the same for each end device.",
      highlight: { connect: true },
      check: (net) => {
        if (net.infra.length !== 1) return ok(false, ["Add exactly one central switch first."]);
        if (net.ends.length < 3) return ok(false, ["Add at least 3 end devices first."]);
        const c = net.infra[0];
        const linked = new Set(net.adj.get(c.id));
        return ok(true, net.ends.filter((e) => !linked.has(e.id)).map((e) => `${e.name} is not connected to ${c.name}.`));
      },
    },
    {
      title: "Check the connections",
      instruction: "Every end device should connect to the central switch only, never directly to another end device.",
      hint: "Select a wrong link and press Delete selected, then reconnect the device to the switch.",
      check: (net) => {
        if (net.infra.length !== 1 || net.ends.length < 3) return ok(false, ["Finish the previous steps first."]);
        const problems = [...endToEndLinks(net)];
        net.ends.forEach((e) => net.deg(e.id) > 1 && problems.push(`${e.name} has ${net.deg(e.id)} links; it should have just one.`));
        const linked = new Set(net.adj.get(net.infra[0].id));
        net.ends.forEach((e) => !linked.has(e.id) && problems.push(`${e.name} is not connected to ${net.infra[0].name}.`));
        return ok(true, problems);
      },
    },
    { title: "Validate the topology", instruction: "The simulator checks whether your network matches a Star topology.", hint: "Read the message under the workspace to see what is missing.", check: validate("star") },
  ],
};

// ---------------------------------------------------------------- Bus
const bus: Guide = {
  id: "bus",
  name: "Bus",
  intro: "A shared backbone of hubs in a straight line, with devices tapped onto it.",
  steps: [
    {
      title: "Add the backbone hubs",
      instruction: "Place 3 hubs in a row. Together they model the shared backbone cable.",
      hint: "Select Hub in the palette and place three of them from left to right.",
      highlight: { palette: ["hub"] },
      check: (net) => {
        const hubs = countOf(net, "hub").length;
        const other = net.infra.filter((d) => d.type !== "hub");
        const p: string[] = [];
        if (hubs < 3) p.push(`${hubs} of 3 hubs added.`);
        if (other.length) p.push(`This bus uses hubs only; ${names(other)} isn't part of a bus backbone.`);
        return ok(hubs >= 3, p);
      },
    },
    {
      title: "Link the hubs in a line",
      instruction: "Use Connect to link Hub-1 to Hub-2, then Hub-2 to Hub-3. Don't close the line into a loop.",
      hint: "The backbone must be a straight chain: each hub links to at most two other hubs.",
      highlight: { connect: true },
      check: (net) => {
        const hubs = countOf(net, "hub");
        if (hubs.length < 3) return ok(false, ["Add at least 3 hubs first."]);
        const g = induced(net, hubs);
        const p: string[] = [];
        if (g.components > 1) p.push("Some hubs aren't linked into the chain yet.");
        hubs.forEach((h) => g.degOf(h.id) > 2 && p.push(`${h.name} links to ${g.degOf(h.id)} hubs; a backbone is a straight line.`));
        if (g.edges.length >= hubs.length) p.push("The hubs form a loop, which would be a ring, not a bus.");
        return ok(g.components === 1 && g.edges.length === hubs.length - 1, p);
      },
    },
    {
      title: "Add end devices",
      instruction: "Place at least 3 PCs, laptops or servers near the backbone.",
      hint: "These are the devices that tap into the shared cable.",
      highlight: { palette: ["pc", "laptop", "server"] },
      check: (net) => ok(net.ends.length >= 3, net.ends.length < 3 ? [`${net.ends.length} of 3 end devices added.`] : []),
    },
    {
      title: "Tap devices onto the backbone",
      instruction: "Connect each end device to one hub on the backbone, with a single link each.",
      hint: "Each PC gets exactly one link, to any hub. Devices don't link to each other.",
      highlight: { connect: true },
      check: (net) => {
        if (net.ends.length < 3 || countOf(net, "hub").length < 3) return ok(false, ["Finish the previous steps first."]);
        return ok(true, [...endToEndLinks(net), ...endsHaveSingleUplink(net, (d) => d.type === "hub", "hub")]);
      },
    },
    { title: "Validate the topology", instruction: "The simulator checks for a Bus topology.", hint: "Read the message under the workspace.", check: validate("bus") },
  ],
};

// ---------------------------------------------------------------- Ring
const ring: Guide = {
  id: "ring",
  name: "Ring",
  intro: "Devices joined in a closed loop; each one connects to exactly two neighbours.",
  steps: [
    {
      title: "Add devices",
      instruction: "Place at least 3 devices, for example 4 PCs, around the workspace in a circle.",
      hint: "Any device types work; keep them in a rough circle so the loop is easy to see.",
      highlight: { palette: ["pc", "laptop", "switch"] },
      check: (net) => ok(net.devices.length >= 3, net.devices.length < 3 ? [`${net.devices.length} of 3 devices added.`] : []),
    },
    {
      title: "Link them one after another",
      instruction: "Use Connect to link each device to the next: 1→2, 2→3, 3→4.",
      hint: "Don't close the loop yet. Each device should have at most two links.",
      highlight: { connect: true },
      check: (net) => {
        if (net.devices.length < 3) return ok(false, ["Add at least 3 devices first."]);
        const g = induced(net, net.devices);
        const p: string[] = [];
        net.devices.forEach((d) => g.degOf(d.id) > 2 && p.push(`${d.name} has ${g.degOf(d.id)} links; in a ring every device has exactly 2.`));
        if (g.components > 1) p.push("Some devices aren't linked into the chain yet.");
        return ok(g.components === 1 && g.edges.length >= net.devices.length - 1, p);
      },
    },
    {
      title: "Close the loop",
      instruction: "Connect the last device back to the first so that every device has exactly two links.",
      hint: "Look for the two devices that have only one link; connect them to each other.",
      highlight: { connect: true },
      check: (net) => {
        if (net.devices.length < 3) return ok(false, ["Add at least 3 devices first."]);
        const bad = net.devices.filter((d) => net.deg(d.id) !== 2);
        return ok(true, bad.map((d) => `${d.name} has ${net.deg(d.id)} link${net.deg(d.id) === 1 ? "" : "s"}; it needs exactly 2.`));
      },
    },
    { title: "Validate the topology", instruction: "The simulator checks for a Ring topology.", hint: "Read the message under the workspace.", check: validate("ring") },
  ],
};

// ---------------------------------------------------------------- Mesh
const mesh: Guide = {
  id: "mesh",
  name: "Mesh",
  intro: "Devices with many direct links, giving several alternative paths.",
  steps: [
    {
      title: "Add devices",
      instruction: "Place at least 4 devices, for example 4 routers.",
      hint: "Routers are typical in meshed networks, but any device works.",
      highlight: { palette: ["router", "switch"] },
      check: (net) => ok(net.devices.length >= 4, net.devices.length < 4 ? [`${net.devices.length} of 4 devices added.`] : []),
    },
    {
      title: "Give every device two links",
      instruction: "Connect devices so that each one has at least two links, providing a backup path.",
      hint: "Start by drawing a loop through all devices.",
      highlight: { connect: true },
      check: (net) => {
        if (net.devices.length < 4) return ok(false, ["Add at least 4 devices first."]);
        return ok(true, net.devices.filter((d) => net.deg(d.id) < 2).map((d) => `${d.name} has ${net.deg(d.id)} link${net.deg(d.id) === 1 ? "" : "s"}; it needs at least 2.`));
      },
    },
    {
      title: "Link every pair (full mesh)",
      instruction: "For a full mesh, connect every device directly to every other device.",
      hint: "n devices need n(n−1)/2 links, e.g. 4 devices need 6 links. A partial mesh is also a valid mesh.",
      highlight: { connect: true },
      check: (net) => {
        const n = net.devices.length;
        if (n < 4) return ok(false, ["Add at least 4 devices first."]);
        const missing: string[] = [];
        for (let i = 0; i < n; i++)
          for (let j = i + 1; j < n; j++) {
            const a = net.devices[i], b = net.devices[j];
            if (!net.adj.get(a.id)!.includes(b.id)) missing.push(`${a.name}–${b.name}`);
          }
        return ok(true, missing.length ? [`${missing.length} of ${(n * (n - 1)) / 2} links missing, e.g. ${missing.slice(0, 3).join(", ")}.`] : []);
      },
    },
    { title: "Validate the topology", instruction: "The simulator checks for a Mesh topology.", hint: "A partial mesh is accepted; the message tells you which kind you built.", check: validate("mesh") },
  ],
};

// ---------------------------------------------------------------- Tree
const tree: Guide = {
  id: "tree",
  name: "Tree",
  intro: "Stars arranged in layers: a root device, branch switches, then end devices.",
  steps: [
    {
      title: "Add a root device",
      instruction: "Place a Router (or Switch) at the top of the workspace. This is the root of the tree.",
      hint: "Select Router in the palette and place it near the top centre.",
      highlight: { palette: ["router", "switch"] },
      check: (net) => ok(net.infra.length >= 1, net.infra.length < 1 ? ["No root device yet."] : []),
    },
    {
      title: "Add branch switches",
      instruction: "Place two Switches below the root. They form the second layer.",
      hint: "You need at least 3 connecting devices in total: one root plus two branches.",
      highlight: { palette: ["switch"] },
      check: (net) => ok(net.infra.length >= 3, net.infra.length < 3 ? [`${net.infra.length} of 3 connecting devices added.`] : []),
    },
    {
      title: "Connect the root to the branches",
      instruction: "Use Connect to link the root to each branch switch. The connecting devices must not form a loop.",
      hint: "Root → Switch-1 and Root → Switch-2 (not Switch-1 → Switch-2).",
      highlight: { connect: true },
      check: (net) => {
        if (net.infra.length < 3) return ok(false, ["Add at least 3 connecting devices first."]);
        const g = induced(net, net.infra);
        const p: string[] = [];
        if (g.components > 1) p.push("Some switches or routers aren't linked to the root yet.");
        if (g.edges.length >= net.infra.length) p.push("The connecting devices form a loop; a tree has no loops.");
        const hasRoot = net.infra.some((d) => g.degOf(d.id) >= 2);
        if (!hasRoot && g.components === 1) p.push("No device links to two others, so there's no root yet.");
        return ok(g.components === 1 && g.edges.length === net.infra.length - 1 && hasRoot, p);
      },
    },
    {
      title: "Add end devices",
      instruction: "Place at least 4 PCs, laptops or servers near the bottom.",
      hint: "Two per branch switch makes a tidy tree.",
      highlight: { palette: ["pc", "laptop", "server"] },
      check: (net) => ok(net.ends.length >= 4, net.ends.length < 4 ? [`${net.ends.length} of 4 end devices added.`] : []),
    },
    {
      title: "Attach end devices to the branches",
      instruction: "Connect each end device to one of the switches, using at least two different switches.",
      hint: "Each end device gets a single link. Spread them across the branch switches.",
      highlight: { connect: true },
      check: (net) => {
        if (net.ends.length < 4 || net.infra.length < 3) return ok(false, ["Finish the previous steps first."]);
        const p = [...endToEndLinks(net), ...endsHaveSingleUplink(net, (d) => net.infra.includes(d), "switch or router")];
        const used = new Set(net.ends.flatMap((e) => net.adj.get(e.id) ?? []));
        if (used.size < 2) p.push("End devices should be spread across at least two switches to form branches.");
        return ok(true, p);
      },
    },
    { title: "Validate the topology", instruction: "The simulator checks for a Tree topology.", hint: "Read the message under the workspace.", check: validate("tree") },
  ],
};

// ---------------------------------------------------------------- Hybrid
const hybrid: Guide = {
  id: "hybrid",
  name: "Hybrid",
  intro: "A star-ring hybrid: switches joined in a ring, each the centre of its own star.",
  steps: [
    {
      title: "Add the ring switches",
      instruction: "Place 3 Switches in a triangle.",
      hint: "These form the ring part of the hybrid.",
      highlight: { palette: ["switch"] },
      check: (net) => ok(net.infra.length >= 3, net.infra.length < 3 ? [`${net.infra.length} of 3 switches added.`] : []),
    },
    {
      title: "Join the switches in a ring",
      instruction: "Use Connect to link Switch-1 → Switch-2 → Switch-3 → Switch-1.",
      hint: "Each switch should have exactly two links to other switches.",
      highlight: { connect: true },
      check: (net) => {
        if (net.infra.length < 3) return ok(false, ["Add at least 3 switches first."]);
        const g = induced(net, net.infra);
        const p = net.infra.filter((d) => g.degOf(d.id) !== 2).map((d) => `${d.name} has ${g.degOf(d.id)} switch link${g.degOf(d.id) === 1 ? "" : "s"}; it needs exactly 2 to be part of the ring.`);
        if (g.components > 1) p.push("The switches aren't all in one loop yet.");
        return ok(g.components === 1 && g.edges.length === net.infra.length, p);
      },
    },
    {
      title: "Add end devices",
      instruction: "Place at least 4 PCs, laptops or servers around the ring.",
      hint: "Put two near each switch to form star branches.",
      highlight: { palette: ["pc", "laptop", "server"] },
      check: (net) => ok(net.ends.length >= 4, net.ends.length < 4 ? [`${net.ends.length} of 4 end devices added.`] : []),
    },
    {
      title: "Attach stars to the ring",
      instruction: "Connect each end device to the nearest switch, using at least two different switches.",
      hint: "Each end device has one link, to a switch in the ring.",
      highlight: { connect: true },
      check: (net) => {
        if (net.ends.length < 4 || net.infra.length < 3) return ok(false, ["Finish the previous steps first."]);
        const p = [...endToEndLinks(net), ...endsHaveSingleUplink(net, (d) => net.infra.includes(d), "switch")];
        const used = new Set(net.ends.flatMap((e) => net.adj.get(e.id) ?? []));
        if (used.size < 2) p.push("Attach end devices to at least two different switches.");
        return ok(true, p);
      },
    },
    { title: "Validate the topology", instruction: "The simulator checks for a Hybrid topology.", hint: "Read the message under the workspace.", check: validate("hybrid") },
  ],
};

export const GUIDES: Guide[] = [star, bus, ring, mesh, tree, hybrid];
export const getGuide = (id: GuideId) => GUIDES.find((g) => g.id === id)!;
