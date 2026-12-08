// lib/topologies.ts
// Single source of truth for the Network Topology module:
// diagram geometry, educational copy, and comparison data.

export type TopologyId = "star" | "bus" | "ring" | "mesh" | "tree" | "hybrid";

/** pc = end device (white circle); switch/router = infrastructure (square);
 *  junction = tap point on a shared cable (small dot, not interactive). */
export type NodeKind = "pc" | "switch" | "router" | "junction";

export interface DiagramNode {
  id: string;
  kind: NodeKind;
  x: number;
  y: number;
  label: string;
}

export interface DiagramEdge {
  id: string;
  from: string;
  to: string;
}

export type CostLevel = "Low" | "Medium" | "High" | "Varies";
export type FaultToleranceLevel = "Low" | "Medium" | "High" | "Very high";
export type ScalabilityLevel = "Low" | "Medium" | "High";

export interface TopologyComparison {
  cost: CostLevel;
  faultTolerance: FaultToleranceLevel;
  scalability: ScalabilityLevel;
  bestFor: string;
}

export interface Topology {
  id: TopologyId;
  name: string;
  tagline: string;
  description: string;
  advantages: string[];
  disadvantages: string[];
  useCases: string[];
  comparison: TopologyComparison;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

/** All diagrams are drawn in this coordinate space. */
export const DIAGRAM_WIDTH = 600;
export const DIAGRAM_HEIGHT = 400;

// ---------- geometry helpers ----------

const polar = (cx: number, cy: number, rx: number, ry: number, deg: number) => {
  const rad = (deg * Math.PI) / 180;
  return { x: Math.round(cx + rx * Math.cos(rad)), y: Math.round(cy + ry * Math.sin(rad)) };
};

const pc = (id: string, x: number, y: number, n: number): DiagramNode => ({
  id,
  kind: "pc",
  x,
  y,
  label: `PC ${n}`,
});

const infra = (
  id: string,
  kind: "switch" | "router",
  x: number,
  y: number,
  label: string,
): DiagramNode => ({ id, kind, x, y, label });

const edge = (from: string, to: string): DiagramEdge => ({ id: `${from}--${to}`, from, to });

// ---------- diagrams ----------

// Star: one central switch, six PCs, one cable each.
const starNodes: DiagramNode[] = [
  infra("hub", "switch", 300, 200, "Central switch"),
  ...[-90, -30, 30, 90, 150, 210].map((deg, i) => {
    const p = polar(300, 200, 230, 145, deg);
    return pc(`pc${i + 1}`, p.x, p.y, i + 1);
  }),
];
const starEdges = starNodes.filter((n) => n.kind === "pc").map((n) => edge("hub", n.id));

// Bus: one shared backbone; each PC drops onto it at a tap point.
const busTapXs = [110, 300, 490];
const busNodes: DiagramNode[] = [
  { id: "j0", kind: "junction", x: 50, y: 200, label: "Bus end" },
  ...busTapXs.map(
    (x, i): DiagramNode => ({ id: `j${i + 1}`, kind: "junction", x, y: 200, label: "Bus tap" }),
  ),
  { id: "j4", kind: "junction", x: 550, y: 200, label: "Bus end" },
  ...busTapXs.flatMap((x, i) => [pc(`pc${i + 1}`, x, 95, i + 1), pc(`pc${i + 4}`, x, 305, i + 4)]),
];
const busEdges: DiagramEdge[] = [
  edge("j0", "j1"),
  edge("j1", "j2"),
  edge("j2", "j3"),
  edge("j3", "j4"),
  ...busTapXs.flatMap((_, i) => [edge(`pc${i + 1}`, `j${i + 1}`), edge(`pc${i + 4}`, `j${i + 1}`)]),
];

// Ring: each PC connects to exactly two neighbours.
const ringNodes: DiagramNode[] = Array.from({ length: 6 }, (_, i) => {
  const p = polar(300, 200, 190, 145, -90 + i * 60);
  return pc(`pc${i + 1}`, p.x, p.y, i + 1);
});
const ringEdges = ringNodes.map((n, i) => edge(n.id, ringNodes[(i + 1) % ringNodes.length].id));

// Mesh: five routers, every pair directly linked (n(n-1)/2 = 10 links).
const meshNodes: DiagramNode[] = Array.from({ length: 5 }, (_, i) => {
  const p = polar(300, 205, 200, 150, -90 + i * 72);
  return infra(`r${i + 1}`, "router", p.x, p.y, `Router ${i + 1}`);
});
const meshEdges: DiagramEdge[] = meshNodes.flatMap((a, i) =>
  meshNodes.slice(i + 1).map((b) => edge(a.id, b.id)),
);

// Tree: root router -> two switches -> two PCs each.
const treeNodes: DiagramNode[] = [
  infra("root", "router", 300, 60, "Root router"),
  infra("sw1", "switch", 170, 185, "Switch A"),
  infra("sw2", "switch", 430, 185, "Switch B"),
  pc("pc1", 100, 330, 1),
  pc("pc2", 240, 330, 2),
  pc("pc3", 360, 330, 3),
  pc("pc4", 500, 330, 4),
];
const treeEdges: DiagramEdge[] = [
  edge("root", "sw1"),
  edge("root", "sw2"),
  edge("sw1", "pc1"),
  edge("sw1", "pc2"),
  edge("sw2", "pc3"),
  edge("sw2", "pc4"),
];

// Hybrid (star-ring): three switches joined in a ring, each the hub of a small star.
const hybridNodes: DiagramNode[] = [
  infra("swA", "switch", 300, 105, "Switch A"),
  infra("swB", "switch", 165, 255, "Switch B"),
  infra("swC", "switch", 435, 255, "Switch C"),
  pc("pc1", 190, 45, 1),
  pc("pc2", 410, 45, 2),
  pc("pc3", 60, 215, 3),
  pc("pc4", 110, 360, 4),
  pc("pc5", 540, 215, 5),
  pc("pc6", 490, 360, 6),
];
const hybridEdges: DiagramEdge[] = [
  edge("swA", "swB"),
  edge("swB", "swC"),
  edge("swC", "swA"),
  edge("swA", "pc1"),
  edge("swA", "pc2"),
  edge("swB", "pc3"),
  edge("swB", "pc4"),
  edge("swC", "pc5"),
  edge("swC", "pc6"),
];

// ---------- content ----------

export const topologies: Topology[] = [
  {
    id: "star",
    name: "Star",
    tagline: "Every device connects to one central switch.",
    description:
      "Each device has its own dedicated cable to a central switch (or hub). All traffic passes through that central device, which forwards it to the right destination. If one cable or PC fails, only that device is affected. If the switch fails, the whole network goes down.",
    advantages: [
      "A failed cable or device does not affect the others",
      "Easy to add, remove, or troubleshoot devices",
      "Dedicated links give consistent performance",
      "Central point makes management and monitoring simple",
    ],
    disadvantages: [
      "The central switch is a single point of failure",
      "Needs more cable than a bus",
      "Size is limited by the switch's port count",
    ],
    useCases: ["Home networks", "Office LANs", "Wi-Fi with an access point", "School labs"],
    comparison: {
      cost: "Medium",
      faultTolerance: "Medium",
      scalability: "High",
      bestFor: "Home and office LANs",
    },
    nodes: starNodes,
    edges: starEdges,
  },
  {
    id: "bus",
    name: "Bus",
    tagline: "All devices share a single backbone cable.",
    description:
      "Every device taps into one shared cable, called the backbone. A signal sent by one device travels along the whole cable and every other device sees it, but only the intended receiver accepts it. Terminators at both ends absorb the signal so it does not bounce back. Because the medium is shared, only one device can transmit at a time without collisions.",
    advantages: [
      "Very little cable is needed",
      "Cheap and simple to set up",
      "Good for small, temporary networks",
    ],
    disadvantages: [
      "A break in the backbone splits or stops the network",
      "Performance drops as more devices share the cable",
      "Collisions are likely when traffic is heavy",
      "Faults are hard to locate",
    ],
    useCases: ["Early Ethernet (10BASE2)", "Small lab setups", "Vehicle buses (e.g. CAN)"],
    comparison: {
      cost: "Low",
      faultTolerance: "Low",
      scalability: "Low",
      bestFor: "Small or temporary networks",
    },
    nodes: busNodes,
    edges: busEdges,
  },
  {
    id: "ring",
    name: "Ring",
    tagline: "Each device connects to two neighbours, forming a loop.",
    description:
      "Every device is linked to exactly two others, so the connections form a closed loop. Data travels around the ring in one direction (or both, in a dual ring), passing through each device until it reaches its destination. Many ring networks use a token so that only one device sends at a time, which avoids collisions.",
    advantages: [
      "Orderly access (such as token passing) avoids collisions",
      "Performance stays predictable under load",
      "No central device is needed",
    ],
    disadvantages: [
      "In a single ring, one broken link or device can stop the whole network",
      "Adding or removing a device can interrupt the ring",
      "Data may pass through many devices before arriving",
    ],
    useCases: ["Token Ring (legacy LANs)", "FDDI backbones", "Metro and telecom rings (SONET/SDH)"],
    comparison: {
      cost: "Medium",
      faultTolerance: "Low",
      scalability: "Medium",
      bestFor: "Predictable, ordered traffic",
    },
    nodes: ringNodes,
    edges: ringEdges,
  },
  {
    id: "mesh",
    name: "Mesh",
    tagline: "Devices have direct links to many or all others.",
    description:
      "In a full mesh, every node has a direct link to every other node, so a network of n nodes needs n(n − 1) / 2 links. If one link fails, traffic simply takes another route. A partial mesh connects only some nodes directly, which keeps most of the resilience at a lower cost.",
    advantages: [
      "Very reliable: multiple paths exist between nodes",
      "A single link failure rarely breaks communication",
      "Direct links can carry heavy traffic without sharing",
    ],
    disadvantages: [
      "Expensive: the number of links grows quickly with each node",
      "Complex to install, configure, and manage",
      "Full mesh does not scale to large networks",
    ],
    useCases: ["Internet backbone", "WAN links between sites", "Wireless mesh networks", "Data-centre cores"],
    comparison: {
      cost: "High",
      faultTolerance: "Very high",
      scalability: "Low",
      bestFor: "Critical links that must stay up",
    },
    nodes: meshNodes,
    edges: meshEdges,
  },
  {
    id: "tree",
    name: "Tree",
    tagline: "Star networks arranged in a hierarchy.",
    description:
      "A tree topology links several star networks to a root device in layers, like branches growing from a trunk. The root connects to second-level switches, which connect to end devices or further switches. This makes it easy to group devices by building, floor, or department. If a parent device fails, everything below it loses connectivity.",
    advantages: [
      "Natural fit for grouping devices by department or floor",
      "Easy to extend by adding another branch",
      "A fault in one branch does not affect other branches",
    ],
    disadvantages: [
      "The root and upper-level devices are critical points of failure",
      "Cabling and device count grow with the hierarchy",
      "Traffic between branches must travel up and back down",
    ],
    useCases: ["Campus networks", "Corporate buildings", "ISP distribution networks"],
    comparison: {
      cost: "Medium",
      faultTolerance: "Medium",
      scalability: "High",
      bestFor: "Campus and enterprise networks",
    },
    nodes: treeNodes,
    edges: treeEdges,
  },
  {
    id: "hybrid",
    name: "Hybrid",
    tagline: "Two or more topologies combined in one network.",
    description:
      "A hybrid topology mixes different topologies to get the strengths of each. The diagram shows a star-ring hybrid: three switches are joined in a ring, and each switch is the hub of its own star of PCs. If one ring link fails, traffic can go the other way around, while each star keeps its easy management.",
    advantages: [
      "Flexible: designed around the organisation's needs",
      "Combines the strengths of several topologies",
      "Can grow by adding another star or segment",
      "Faults can be contained within one segment",
    ],
    disadvantages: [
      "Harder to design and manage than a single topology",
      "Usually costs more to build",
      "Troubleshooting needs a clear view of the whole design",
    ],
    useCases: ["Large enterprises", "University campuses", "Data centres", "Multi-site organisations"],
    comparison: {
      cost: "Varies",
      faultTolerance: "High",
      scalability: "High",
      bestFor: "Large, mixed-requirement networks",
    },
    nodes: hybridNodes,
    edges: hybridEdges,
  },
];

export const DEFAULT_TOPOLOGY_ID: TopologyId = "star";

export const getTopology = (id: TopologyId): Topology =>
  topologies.find((t) => t.id === id) ?? topologies[0];
