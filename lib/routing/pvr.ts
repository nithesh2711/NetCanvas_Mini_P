export type ASLink = {
  a: string;
  b: string;
  rel: "customer-provider" | "peer";
  provider?: string;
};
export type ASGraph = { nodes: string[]; links: ASLink[] };
export type Rel = "customer" | "provider" | "peer" | "self";

export type Route = {
  dest: string;
  path: string[];
  from: string;
  rel: Rel;
  localPref: number;
};
export type PvrEvent = {
  round: number;
  from: string;
  to: string;
  advPath: string[];
  result: "accepted" | "rejected-loop" | "rejected-policy" | "not-better";
  reason: string;
  candidate?: string[];
  localPref?: number;
  rel?: Rel;
  previousBest?: { path: string[]; localPref: number; from: string } | null;
  learnedFrom?: Rel;
  exportTo?: Rel;
};

export const sampleAS: ASGraph = {
  nodes: ["AS100", "AS200", "AS300", "AS400"],
  links: [
    { a: "AS100", b: "AS200", rel: "peer" },
    { a: "AS100", b: "AS300", rel: "customer-provider", provider: "AS100" },
    { a: "AS200", b: "AS400", rel: "customer-provider", provider: "AS200" },
    { a: "AS300", b: "AS400", rel: "peer" },
    { a: "AS200", b: "AS300", rel: "peer" },
  ],
};

export const asNeighbors = (graph: ASGraph, node: string) =>
  graph.links
    .filter((link) => link.a === node || link.b === node)
    .map((link) => ({ id: link.a === node ? link.b : link.a, link }));

function relTo(link: ASLink, me: string): Rel {
  if (link.rel === "peer") return "peer";
  return link.provider === me ? "customer" : "provider";
}

const PREF: Record<Rel, number> = {
  self: 1000,
  customer: 300,
  peer: 200,
  provider: 100,
};

function better(a: Route, b: Route): boolean {
  if (a.localPref !== b.localPref) return a.localPref > b.localPref;
  if (a.path.length !== b.path.length) return a.path.length < b.path.length;
  return a.from < b.from;
}

export function runPVR(graph: ASGraph, dest: string, usePolicy = true) {
  const best: Record<string, Route | null> = {};
  const all: Record<string, Route[]> = {};
  graph.nodes.forEach((node) => {
    best[node] = null;
    all[node] = [];
  });
  if (!graph.nodes.includes(dest)) return { best, all, events: [], rounds: 0 };

  best[dest] = {
    dest,
    path: [dest],
    from: "self",
    rel: "self",
    localPref: PREF.self,
  };
  const events: PvrEvent[] = [];
  let round = 0;
  let changed = true;

  while (changed && round < graph.nodes.length * graph.nodes.length) {
    changed = false;
    round++;
    const snapshot = { ...best };
    for (const node of graph.nodes) {
      const route = snapshot[node];
      if (!route) continue;
      for (const { id: neighbor, link } of asNeighbors(graph, node)) {
        const neighborRel = relTo(link, node);
        if (
          usePolicy &&
          route.rel !== "self" &&
          route.rel !== "customer" &&
          neighborRel !== "customer"
        ) {
          events.push({
            round,
            from: node,
            to: neighbor,
            advPath: route.path,
            result: "rejected-policy",
            reason: `${node} learned this from a ${route.rel}; it is not exported to a ${neighborRel}`,
            learnedFrom: route.rel,
            exportTo: neighborRel,
          });
          continue;
        }
        if (route.path.includes(neighbor)) {
          events.push({
            round,
            from: node,
            to: neighbor,
            advPath: route.path,
            result: "rejected-loop",
            reason: `${neighbor} found its own AS number in AS_PATH [${route.path.join(" ")}]`,
          });
          continue;
        }

        const relationship = relTo(link, neighbor);
        const candidate: Route = {
          dest,
          path: [neighbor, ...route.path],
          from: node,
          rel: relationship,
          localPref: usePolicy ? PREF[relationship] : 100,
        };
        all[neighbor] = [
          ...all[neighbor].filter((item) => item.from !== node),
          candidate,
        ];
        const current = best[neighbor];
        const previousBest = current
          ? {
              path: current.path,
              localPref: current.localPref,
              from: current.from,
            }
          : null;
        if (!current || better(candidate, current)) {
          best[neighbor] = candidate;
          changed = true;
          events.push({
            round,
            from: node,
            to: neighbor,
            advPath: route.path,
            result: "accepted",
            reason: `new best: learned from ${relationship}, local-pref ${candidate.localPref}, AS_PATH length ${route.path.length}`,
            candidate: candidate.path,
            localPref: candidate.localPref,
            rel: relationship,
            previousBest,
          });
        } else {
          events.push({
            round,
            from: node,
            to: neighbor,
            advPath: route.path,
            result: "not-better",
            reason: `valid but not better than current (pref ${current.localPref}, length ${current.path.length - 1})`,
            candidate: candidate.path,
            localPref: candidate.localPref,
            rel: relationship,
            previousBest,
          });
        }
      }
    }
  }
  return { best, all, events, rounds: round };
}
