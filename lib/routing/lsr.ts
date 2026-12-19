import { Graph, neighbors } from "./graph";

export type LSP = {
  origin: string;
  seq: number;
  links: { id: string; cost: number }[];
};
export type FloodStep = {
  text: string;
  from: string;
  to: string;
  kind: "send" | "dup" | "accept";
  origin: string;
  seq: number;
};
export type DijkRow = {
  chosen: string;
  visited: string[];
  dist: Record<string, number>;
  pred: Record<string, string>;
  notes: string[];
};

export function makeLSPs(g: Graph): LSP[] {
  return g.nodes.map((node) => ({
    origin: node,
    seq: 1,
    links: neighbors(g, node),
  }));
}

export function flood(g: Graph, lsps: LSP[]) {
  const steps: FloodStep[] = [];
  const database: Record<string, Record<string, LSP>> = {};
  g.nodes.forEach((node) => {
    database[node] = {};
    const own = lsps.find((lsp) => lsp.origin === node);
    if (own) database[node][node] = own;
  });

  for (const lsp of lsps) {
    if (!database[lsp.origin]) continue;
    const queue: { at: string; from: string }[] = [
      { at: lsp.origin, from: "" },
    ];
    while (queue.length) {
      const { at, from } = queue.shift()!;
      for (const neighbor of neighbors(g, at)) {
        if (neighbor.id === from) continue;
        const existing = database[neighbor.id][lsp.origin];
        if (existing && existing.seq >= lsp.seq) {
          steps.push({
            from: at,
            to: neighbor.id,
            kind: "dup",
            origin: lsp.origin,
            seq: lsp.seq,
            text: `LSP(${lsp.origin}, seq ${lsp.seq}) ${at}→${neighbor.id}: duplicate/outdated, discarded`,
          });
        } else {
          database[neighbor.id][lsp.origin] = lsp;
          steps.push({
            from: at,
            to: neighbor.id,
            kind: "accept",
            origin: lsp.origin,
            seq: lsp.seq,
            text: `LSP(${lsp.origin}, seq ${lsp.seq}) ${at}→${neighbor.id}: new, stored and forwarded`,
          });
          queue.push({ at: neighbor.id, from: at });
        }
      }
    }
  }
  return { steps, db: database };
}

export function dijkstra(g: Graph, src: string) {
  const dist: Record<string, number> = {};
  const pred: Record<string, string> = {};
  g.nodes.forEach((node) => {
    dist[node] = Infinity;
    pred[node] = "-";
  });
  if (!g.nodes.includes(src)) return { rows: [] as DijkRow[], dist, pred };
  dist[src] = 0;

  const visited: string[] = [];
  const rows: DijkRow[] = [];
  while (visited.length < g.nodes.length) {
    const candidates = g.nodes.filter(
      (node) => !visited.includes(node) && Number.isFinite(dist[node]),
    );
    if (!candidates.length) break;
    const current = candidates.reduce((a, b) => (dist[b] < dist[a] ? b : a));
    visited.push(current);
    const notes: string[] = [];

    for (const neighbor of neighbors(g, current)) {
      if (visited.includes(neighbor.id)) continue;
      const nextDistance = dist[current] + neighbor.cost;
      const oldDistance = dist[neighbor.id];
      const oldValue = Number.isFinite(oldDistance) ? oldDistance : "∞";
      if (nextDistance < oldDistance) {
        dist[neighbor.id] = nextDistance;
        pred[neighbor.id] = current;
        notes.push(
          `${neighbor.id}: ${dist[current]}+${neighbor.cost} = ${nextDistance} < ${oldValue} → update, pred = ${current}`,
        );
      } else {
        notes.push(
          `${neighbor.id}: ${dist[current]}+${neighbor.cost} = ${nextDistance} ≥ ${oldValue} → no change`,
        );
      }
    }
    rows.push({
      chosen: current,
      visited: [...visited],
      dist: { ...dist },
      pred: { ...pred },
      notes,
    });
  }
  return { rows, dist, pred };
}

export function pathTo(
  pred: Record<string, string>,
  src: string,
  dst: string,
): string[] {
  if (!(src in pred) || !(dst in pred)) return [];
  const path = [dst];
  const visited = new Set(path);

  while (path[0] !== src && path.length <= Object.keys(pred).length) {
    const previous = pred[path[0]];
    if (!previous || previous === "-" || visited.has(previous)) return [];
    path.unshift(previous);
    visited.add(previous);
  }
  return path[0] === src ? path : [];
}

export function nextHop(
  pred: Record<string, string>,
  src: string,
  dst: string,
): string {
  const path = pathTo(pred, src, dst);
  return path.length > 1 ? path[1] : "-";
}
