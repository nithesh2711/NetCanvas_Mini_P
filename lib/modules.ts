export type IconName =
  | "dashboard"
  | "packet"
  | "subnet"
  | "routing"
  | "topology"
  | "osi"
  | "quiz";

export type ModuleItem = {
  name: string;
  href: string;
  description: string;
  icon: IconName;
};

export const modules: ModuleItem[] = [
  {
    name: "Packet Simulator",
    href: "/packet-simulator",
    description:
      "Send packets across a virtual network and watch headers, hops, and delivery step by step.",
    icon: "packet",
  },
  {
    name: "IP Subnetting",
    href: "/ip-subnetting",
    description:
      "Practice CIDR, subnet masks, host ranges, and VLSM with instant working-out.",
    icon: "subnet",
  },
  {
    name: "Routing Algorithms",
    href: "/routing-algorithms",
    description:
      "Visualize Dijkstra, Bellman-Ford, and distance-vector routing on custom graphs.",
    icon: "routing",
  },
  {
    name: "Network Topologies",
    href: "/network-topologies",
    description:
      "Explore bus, star, ring, mesh, and hybrid layouts and compare their trade-offs.",
    icon: "topology",
  },
  {
    name: "OSI Model",
    href: "/osi-model",
    description:
      "Walk through all seven layers and see how data is encapsulated at each one.",
    icon: "osi",
  },
  {
    name: "Practice Quizzes",
    href: "/practice-quizzes",
    description:
      "Test yourself with topic quizzes and get explanations for every answer.",
    icon: "quiz",
  },
];