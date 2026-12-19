import { fmt, neighbors, type Graph } from "./graph";
import type { DvrPolicy, DvrStep, Table } from "./dvr";
import type { DijkRow, FloodStep, LSP } from "./lsr";
import type { PvrEvent, Route } from "./pvr";

export type Explanation = {
  title: string;
  what: string;
  why: string;
  who: string;
  changes: string[];
  result: string;
};

export type CellChange = {
  router: string;
  dest: string;
  oldDist: number;
  oldNext: string;
  newDist: number;
  newNext: string;
};

export type Advertisement = { from: string; to: string; dest: string };

export function diffTables(prev: Table | null, cur: Table): CellChange[] {
  if (!prev) return [];
  const changes: CellChange[] = [];
  for (const [router, destinations] of Object.entries(cur)) {
    for (const [dest, next] of Object.entries(destinations)) {
      const old = prev[router]?.[dest];
      if (old && (old.dist !== next.dist || old.next !== next.next)) {
        changes.push({
          router,
          dest,
          oldDist: old.dist,
          oldNext: old.next,
          newDist: next.dist,
          newNext: next.next,
        });
      }
    }
  }
  return changes;
}

function routeAdvertisements(
  graph: Graph,
  table: Table,
): Advertisement[] {
  const advertisements: Advertisement[] = [];
  for (const router of graph.nodes) {
    for (const neighbor of neighbors(graph, router)) {
      for (const dest of graph.nodes) {
        const route = table[neighbor.id]?.[dest];
        if (route?.next === router && neighbor.id !== dest) {
          advertisements.push({
            from: neighbor.id,
            to: router,
            dest,
          });
        }
      }
    }
  }
  return advertisements;
}

export function poisonedAds(graph: Graph, table: Table): Advertisement[] {
  return routeAdvertisements(graph, table);
}

export function splitHorizonAds(graph: Graph, table: Table): Advertisement[] {
  return routeAdvertisements(graph, table);
}

export function explainDvr(
  graph: Graph,
  steps: DvrStep[],
  index: number,
  policy: DvrPolicy,
  before: Table | null,
  converged: boolean,
  focus = "",
): Explanation {
  const step = steps[index];
  if (!step) {
    return {
      title: "No simulation",
      what: "There is no simulation step to display.",
      why: "Correct the network configuration before running the algorithm.",
      who: "-",
      changes: [],
      result: "-",
    };
  }

  if (index === 0 && before) {
    const changes = diffTables(before, step.tables);
    return {
      title: "Immediately after the link failure",
      what:
        "Routers invalidate routes whose next hop is no longer directly connected. Other previously learned entries may remain stale.",
      why:
        "A router detects a failure on its own links first; other routers learn about it through subsequent updates.",
      who: `Routers with changed entries: ${[...new Set(changes.map((item) => item.router))].join(", ") || "none"}.`,
      changes: changes.map(
        (item) =>
          `${item.router} → ${item.dest}: ${fmt(item.oldDist)} via ${item.oldNext} → ${fmt(item.newDist)} via ${item.newNext}`,
      ),
      result:
        "The next steps show how the changed route information propagates.",
    };
  }

  if (index === 0) {
    return {
      title: "Initial routing tables",
      what:
        "Each router starts with cost 0 to itself, direct-link costs to its neighbours, and infinity to other destinations.",
      why:
        "Distance-vector routers learn remote destinations from their neighbours' advertised distances.",
      who: `All routers: ${graph.nodes.join(", ")}.`,
      changes: graph.nodes.map(
        (router) =>
          `${router}: ${graph.nodes
            .map((dest) => `${dest}=${fmt(step.tables[router][dest].dist)}`)
            .join(", ")}`,
      ),
      result: "The initial state is ready for neighbour updates.",
    };
  }

  const changes = diffTables(steps[index - 1].tables, step.tables);
  const routers = [...new Set(changes.map((item) => item.router))];
  const details = changes.slice(0, 40).map(
    (item) =>
      `${item.router} → ${item.dest}: ${fmt(item.oldDist)} via ${item.oldNext} → ${fmt(item.newDist)} via ${item.newNext}`,
  );
  if (changes.length > details.length) {
    details.push(`…and ${changes.length - details.length} more changes`);
  }
  const policyDescription =
    policy === "split-horizon"
      ? " Split Horizon omits a route when advertising it back to the neighbour from which it was learned."
      : policy === "poison-reverse"
        ? " Poison Reverse advertises that route back with an infinite metric."
        : "";
  const result = !step.changed
    ? "No distances changed in this round; the routing tables have converged."
    : index === steps.length - 1 && !converged
      ? "The iteration limit was reached while entries were still changing."
      : `${changes.length} routing-table entr${changes.length === 1 ? "y changed" : "ies changed"}; another update round is needed.`;
  const who = routers.length
    ? `Routers with changed entries: ${routers.join(", ")}.`
    : "No router changed its table.";

  return {
    title: step.title,
    what: `Routers compare routes advertised by their neighbours using D_x(y) = min_v [c(x,v) + D_v(y)].${policyDescription}`,
    why:
      "Each update can improve a router's knowledge using the distances its neighbours currently advertise.",
    who:
      focus && graph.nodes.includes(focus)
        ? `${who} Inspecting ${focus}: neighbours are ${neighbors(graph, focus)
            .map((neighbor) => neighbor.id)
            .join(", ") || "none"}.`
        : who,
    changes: details,
    result,
  };
}

export function connectedComponents(graph: Graph): string[][] {
  const seen = new Set<string>();
  const components: string[][] = [];
  for (const node of graph.nodes) {
    if (seen.has(node)) continue;
    const component: string[] = [];
    const pending = [node];
    seen.add(node);
    while (pending.length) {
      const current = pending.pop()!;
      component.push(current);
      for (const neighbor of neighbors(graph, current)) {
        if (!seen.has(neighbor.id)) {
          seen.add(neighbor.id);
          pending.push(neighbor.id);
        }
      }
    }
    components.push(component);
  }
  return components;
}

export function lsdbAt(
  nodes: string[],
  lsps: LSP[],
  steps: FloodStep[],
  upto: number,
): Record<string, Record<string, LSP>> {
  const database: Record<string, Record<string, LSP>> = {};
  for (const node of nodes) {
    database[node] = {};
    const ownLsp = lsps.find((lsp) => lsp.origin === node);
    if (ownLsp) database[node][node] = ownLsp;
  }
  for (let index = 0; index <= upto && index < steps.length; index++) {
    const step = steps[index];
    if (step.kind !== "accept") continue;
    const lsp = lsps.find((item) => item.origin === step.origin);
    if (lsp && database[step.to]) database[step.to][step.origin] = lsp;
  }
  return database;
}

export function explainFlood(
  graph: Graph,
  lsps: LSP[],
  steps: FloodStep[],
  index: number,
): Explanation {
  const step = steps[index];
  if (!step) {
    const components = connectedComponents(graph);
    return {
      title: "LSP flooding",
      what: "No LSP transmission is required in the current topology.",
      why: graph.edges.length
        ? "There are no flooding transmissions to display for this step."
        : "With no links, every router is an isolated connected component and has no neighbour to receive an LSP.",
      who: graph.nodes.length
        ? `${graph.nodes.length} router(s) in ${components.length} connected component(s).`
        : "No routers.",
      changes: [],
      result:
        "Flooding only distributes LSPs within connected components; disconnected components do not exchange packets.",
    };
  }
  const database = lsdbAt(graph.nodes, lsps, steps, index);
  const storedCount = Object.keys(database[step.to] ?? {}).length;
  const component = connectedComponents(graph).find((nodes) =>
    nodes.includes(step.origin),
  ) ?? [];
  const accepted = step.kind === "accept";
  const forwardTargets = neighbors(graph, step.to)
    .map((neighbor) => neighbor.id)
    .filter((node) => node !== step.from);
  return {
    title: `LSP flooding · transmission ${index + 1} of ${steps.length}`,
    what: `${step.from} sends LSP(${step.origin}, sequence ${step.seq}) to neighbour ${step.to}.`,
    why:
      `A newly accepted LSP is forwarded within its connected component (${component.length} router(s)). Already-known copies are discarded; disconnected components do not exchange LSPs.`,
    who: `Sender: ${step.from}; receiver: ${step.to}; LSP origin: ${step.origin}.`,
    changes: accepted
      ? [
          `${step.to} stores LSP ${step.origin}; its database now contains ${storedCount} router record(s).`,
          forwardTargets.length
            ? `${step.to} can forward the LSP to ${forwardTargets.join(", ")}.`
            : `${step.to} has no other neighbour to forward this LSP to.`,
        ]
      : [
          `${step.to} already has an LSP from ${origin} with an equal or newer sequence number.`,
          "The duplicate is neither stored again nor forwarded.",
        ],
    result: accepted
    ? `LSP stored. It will be flooded within the connected component containing ${step.origin}, not across disconnected links.`
      : "LSP discarded; this copy does not continue through this link.",
  };
}

export function explainDijkstra(
  graph: Graph,
  rows: DijkRow[],
  index: number,
  source: string,
): Explanation {
  const row = rows[index];
  if (!row) {
    return {
      title: "Dijkstra",
      what: "There is no Dijkstra iteration to display.",
      why: "The source may be invalid, or no router is reachable from it.",
      who: "-",
      changes: [],
      result: "No iteration is available.",
    };
  }
  const previous = index > 0
    ? rows[index - 1]
    : {
        dist: Object.fromEntries(
          graph.nodes.map((node) => [node, node === source ? 0 : Infinity]),
        ),
        pred: Object.fromEntries(graph.nodes.map((node) => [node, "-"])),
        visited: [],
      };
  const neighborsExamined = neighbors(graph, row.chosen)
    .map((neighbor) => neighbor.id)
    .filter((node) => !row.visited.includes(node));
  const changes = graph.nodes
    .filter(
      (node) =>
        row.dist[node] !== previous.dist[node] ||
        row.pred[node] !== previous.pred[node],
    )
    .map(
      (node) =>
        `${node}: distance ${fmt(previous.dist[node])} → ${fmt(row.dist[node])}; predecessor ${previous.pred[node]} → ${row.pred[node]}`,
    );
  const unreachable = graph.nodes.filter((node) => !row.visited.includes(node));
  const complete = index === rows.length - 1;
  return {
    title: `Dijkstra · iteration ${index + 1}`,
    what: `Select ${row.chosen}, the unvisited router with the smallest finite tentative distance (${fmt(row.dist[row.chosen])}), then relax its unvisited neighbours.`,
    why:
      "With positive link costs, no path through another unvisited router can improve the selected router's distance.",
    who: `Selected: ${row.chosen}. Neighbours examined: ${neighborsExamined.join(", ") || "none"}.`,
    changes: changes.length ? changes : ["No distance or predecessor changed."],
    result: complete
      ? `All routers reachable from ${source} are finalized.${unreachable.length ? ` Unreachable routers: ${unreachable.join(", ")}.` : ""}`
      : `Visited so far: ${row.visited.join(", ")}.`,
  };
}

export type PvrState = {
  best: Record<string, Route | null>;
  known: Record<string, Record<string, string[]>>;
};

type DetailedPvrEvent = PvrEvent & {
  candidate?: string[];
  localPref?: number;
  rel?: Route["rel"];
  previousBest?: Pick<Route, "path" | "localPref" | "from"> | null;
};

export function pvrStateAt(
  nodes: string[],
  events: DetailedPvrEvent[],
  destination: string,
  index: number,
): PvrState {
  const best: Record<string, Route | null> = {};
  const known: Record<string, Record<string, string[]>> = {};
  for (const node of nodes) {
    best[node] = null;
    known[node] = {};
  }
  if (nodes.includes(destination)) {
    best[destination] = {
      dest: destination,
      path: [destination],
      from: "self",
      rel: "self",
      localPref: 1000,
    };
  }
  for (let eventIndex = 0; eventIndex <= index && eventIndex < events.length; eventIndex++) {
    const event = events[eventIndex];
    if (event.result !== "accepted" && event.result !== "not-better") continue;
    const path = event.candidate ?? [event.to, ...event.advPath];
    known[event.to][event.from] = path;
    if (event.result === "accepted") {
      best[event.to] = {
        dest: destination,
        path,
        from: event.from,
        rel: event.rel ?? "peer",
        localPref: event.localPref ?? 100,
      };
    }
  }
  return { best, known };
}

type RouteChoice = Pick<Route, "path" | "localPref" | "from">;

export function whyBetter(winner: RouteChoice, other: RouteChoice): string {
  if (winner.localPref !== other.localPref) {
    return `higher local preference (${winner.localPref} vs ${other.localPref})`;
  }
  if (winner.path.length !== other.path.length) {
    return `shorter AS_PATH (${winner.path.length - 1} vs ${other.path.length - 1} hops)`;
  }
  return `the simulator's neighbour tie-break (${winner.from} before ${other.from})`;
}

export function explainPvr(
  event: DetailedPvrEvent | undefined,
  index: number,
  total: number,
  destination: string,
  state: PvrState,
): Explanation {
  if (!event) {
    return {
      title: "No advertisements",
      what: `${destination} has no advertisements to display.`,
      why: "Routes are exchanged between neighbouring autonomous systems.",
      who: "-",
      changes: [],
      result: "Nothing to simulate.",
    };
  }
  const routePath = event.candidate ?? [event.to, ...event.advPath];
  const finalStep = index === total - 1;
  if (event.result === "rejected-loop") {
    return {
      title: `Round ${event.round} · loop rejection`,
      what: `${event.from} advertises [${event.advPath.join(" ")}] to ${event.to}.`,
      why: `${event.to} finds its own AS number in the AS_PATH, so accepting the route would form a loop.`,
      who: `Advertising AS: ${event.from}; receiving AS: ${event.to}.`,
      changes: [`${event.to} keeps its current best route.`],
      result: `Advertisement rejected for an AS_PATH loop.${finalStep ? " This is the final event." : ""}`,
    };
  }
  if (event.result === "rejected-policy") {
    return {
      title: `Round ${event.round} · export policy`,
      what: `${event.from} considers advertising [${event.advPath.join(" ")}] to ${event.to}.`,
      why:
        "The route is rejected by the simulator's valley-free export policy; this is distinct from an AS_PATH loop rejection.",
      who: `Advertising AS: ${event.from}; receiving AS: ${event.to}.`,
      changes: [`${event.to}'s route table is unchanged.`],
      result: `Advertisement rejected by export policy.${finalStep ? " This is the final event." : ""}`,
    };
  }
  const existing = event.previousBest;
  const known = Object.entries(state.known[event.to] ?? {}).map(
    ([from, path]) => `via ${from}: [${path.join(" ")}]`,
  );
  if (event.result === "accepted") {
    return {
      title: `Round ${event.round} · route accepted`,
      what: `${event.from} advertises [${event.advPath.join(" ")}] to ${event.to}; the receiver prepends its AS to the candidate path.`,
      why: existing
        ? `The candidate beats the previous route by ${whyBetter(
            {
              path: routePath,
              localPref: event.localPref ?? 100,
              from: event.from,
            },
            existing,
          )}.`
        : "No better route was known, and this advertisement passed the route checks.",
      who: `Advertising AS: ${event.from}; receiving AS: ${event.to}.`,
      changes: [
        `${event.to}: ${existing ? `[${existing.path.join(" ")}]` : "no route"} → [${routePath.join(" ")}].`,
        `Known routes at ${event.to}: ${known.join(" | ") || "none"}.`,
      ],
      result: `Route accepted and selected.${finalStep ? " Route information is stable at the end of this run." : ""}`,
    };
  }
  return {
    title: `Round ${event.round} · alternative route`,
    what: `${event.from} advertises [${event.advPath.join(" ")}] to ${event.to}.`,
    why: existing
      ? `The route is valid, but the current best route is preferred by ${whyBetter(
          existing,
          {
            path: routePath,
            localPref: event.localPref ?? 100,
            from: event.from,
          },
        )}.`
      : "The advertisement is valid but was not selected as the best route.",
    who: `Advertising AS: ${event.from}; receiving AS: ${event.to}.`,
    changes: [
      `${event.to} retains its current best route.`,
      `Known routes at ${event.to}: ${known.join(" | ") || "none"}.`,
    ],
    result: `Valid route retained as an alternative.${finalStep ? " This is the final event." : ""}`,
  };
}
