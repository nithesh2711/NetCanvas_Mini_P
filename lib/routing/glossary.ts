export type GlossaryEntry = { term: string; meaning: string };

export const glossary: Record<string, GlossaryEntry> = {
  "distance-vector": {
    term: "Distance vector",
    meaning:
      "A list of destinations and their costs that a router sends to its immediate neighbours.",
  },
  "bellman-ford": {
    term: "Bellman-Ford",
    meaning:
      "Finds least-cost paths by repeatedly improving cost estimates using neighbours' estimates.",
  },
  "next-hop": {
    term: "Next hop",
    meaning: "The neighbouring router that receives packets for a destination.",
  },
  convergence: {
    term: "Convergence",
    meaning:
      "The state in which another update round changes no routing-table entries.",
  },
  "split-horizon": {
    term: "Split Horizon",
    meaning:
      "A router does not advertise a route back to the neighbour from which it learned that route.",
  },
  "poison-reverse": {
    term: "Poison Reverse",
    meaning:
      "A router advertises a route back to the neighbour it learned it from with an infinite metric, rather than omitting the route.",
  },
  "count-to-infinity": {
    term: "Count-to-Infinity",
    meaning:
      "After a failure, routers can repeatedly accept stale routes from one another, causing the advertised metric to increase until the protocol's infinity limit is reached.",
  },
  "link-cost": {
    term: "Link cost",
    meaning: "A measure of the cost of using a network link.",
  },
  lsp: {
    term: "LSP (Link State Packet)",
    meaning:
      "A packet describing a router, its neighbouring links, their costs, and a sequence number.",
  },
  lsdb: {
    term: "LSDB (Link State Database)",
    meaning:
      "The collected link-state information known by a router. Flooding distributes LSPs within the connected component.",
  },
  flooding: {
    term: "Flooding",
    meaning:
      "Forwarding a newly received LSP to neighbours other than the one it arrived from.",
  },
  "sequence-number": {
    term: "Sequence number",
    meaning:
      "A value used to distinguish newer LSPs from duplicate or outdated copies.",
  },
  dijkstra: {
    term: "Dijkstra's algorithm",
    meaning:
      "Builds shortest paths from a source by repeatedly finalizing the closest unvisited router.",
  },
  "tentative-distance": {
    term: "Tentative distance",
    meaning:
      "The best distance currently known to a router; it becomes final when that router is visited.",
  },
  predecessor: {
    term: "Predecessor",
    meaning: "The router immediately before a destination on the current best path.",
  },
  spt: {
    term: "Shortest-path tree",
    meaning: "The shortest paths from one source to all reachable routers.",
  },
  as: {
    term: "Autonomous System (AS)",
    meaning:
      "A group of networks under one administration, identified by an AS number.",
  },
  "as-path": {
    term: "AS_PATH",
    meaning: "The ordered list of ASes a route has traversed.",
  },
  "local-pref": {
    term: "Local preference",
    meaning:
      "A policy value that an AS uses to prefer one route over another; higher values win in this simulator.",
  },
  bgp: {
    term: "BGP",
    meaning:
      "The inter-domain path-vector protocol that exchanges routes between autonomous systems.",
  },
  "valley-free": {
    term: "Valley-free export",
    meaning:
      "In this simplified policy, routes learned from peers or providers are advertised only to customers.",
  },
  customer: {
    term: "Customer",
    meaning: "An AS that obtains network transit from a provider.",
  },
  provider: {
    term: "Provider",
    meaning: "An AS that provides network transit to customers.",
  },
  peer: {
    term: "Peer",
    meaning: "An AS that exchanges traffic with another AS as a peer.",
  },
  rip: {
    term: "RIP",
    meaning:
      "Routing Information Protocol, a distance-vector protocol with a maximum usable hop count of 15.",
  },
  ospf: {
    term: "OSPF",
    meaning:
      "Open Shortest Path First, a link-state protocol that runs SPF calculations over its link-state database.",
  },
};
