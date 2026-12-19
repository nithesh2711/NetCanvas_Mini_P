import { Graph, neighbors } from "./graph";

export type Row = { dist: number; next: string };
export type Table = Record<string, Record<string, Row>>;
export type DvrPolicy = "none" | "split-horizon" | "poison-reverse";
export type DvrStep = {
  title: string;
  tables: Table;
  calcs: string[];
  changed: boolean;
  from?: string;
};

const INF = Infinity;
const f = (n: number) => (Number.isFinite(n) ? n : "∞");

const clone = (table: Table): Table =>
  Object.fromEntries(
    Object.entries(table).map(([router, destinations]) => [
      router,
      Object.fromEntries(
        Object.entries(destinations).map(([destination, row]) => [
          destination,
          { ...row },
        ]),
      ),
    ]),
  );

export function runDVR(
  g: Graph,
  poison = false,
  start?: Table,
  maxIter = Math.max(g.nodes.length - 1, 1),
  policy: DvrPolicy = poison ? "poison-reverse" : "none",
): { steps: DvrStep[]; iterations: number; converged: boolean } {
  let tables: Table = {};
  for (const router of g.nodes) {
    tables[router] = {};
    for (const destination of g.nodes) {
      tables[router][destination] = {
        dist: router === destination ? 0 : INF,
        next: router === destination ? router : "-",
      };
    }
    for (const neighbor of neighbors(g, router)) {
      tables[router][neighbor.id] = { dist: neighbor.cost, next: neighbor.id };
    }
  }

  let title = "Initial tables";
  let note = "Self = 0, neighbours = link cost, others = ∞";
  if (start) {
    tables = clone(start);
    for (const router of g.nodes) {
      const adjacent = neighbors(g, router);
      for (const destination of g.nodes) {
        if (router === destination) continue;
        const route = tables[router][destination];
        if (route.next !== "-" && !adjacent.some((item) => item.id === route.next))
          tables[router][destination] = { dist: INF, next: "-" };
        const direct = adjacent.find((item) => item.id === destination);
        if (direct && direct.cost < tables[router][destination].dist)
          tables[router][destination] = { dist: direct.cost, next: destination };
      }
    }
    title = "Tables right after the link failure";
    note = "Old converged tables; routes through the dead link are invalidated, the rest are kept";
  }

  const steps: DvrStep[] = [
    { title, tables: clone(tables), calcs: [note], changed: true },
  ];
  let converged = false;

  for (let iteration = 1; iteration <= maxIter; iteration++) {
    const previous = clone(tables);
    const next = clone(tables);
    const calcs: string[] = [];
    let changed = false;

    for (const router of g.nodes) {
      for (const destination of g.nodes) {
        if (router === destination) continue;
        let best = INF;
        let via = "-";
        const parts: string[] = [];

        for (const neighbor of neighbors(g, router)) {
          const route = previous[neighbor.id][destination];
          const learnedFromRouter =
            route.next === router && neighbor.id !== destination;
          if (policy === "split-horizon" && learnedFromRouter) {
            parts.push(
              `via ${neighbor.id}: omitted by Split Horizon (route was learned from ${router})`,
            );
            continue;
          }

          let advertised = route.dist;
          if (policy === "poison-reverse" && learnedFromRouter) {
            advertised = INF;
          }
          const total = neighbor.cost + advertised;
          parts.push(
            `c(${router},${neighbor.id})+D${neighbor.id}(${destination}) = ${neighbor.cost}+${f(advertised)}${policy === "poison-reverse" && learnedFromRouter ? " (Poison Reverse)" : ""} = ${f(total)}`,
          );
          if (total < best) {
            best = total;
            via = neighbor.id;
          }
        }

        calcs.push(
          `D${router}(${destination}) = min[ ${parts.join(" ; ")} ] = ${f(best)} via ${via}`,
        );
        if (best !== previous[router][destination].dist) changed = true;
        if (
          best !== previous[router][destination].dist ||
          via !== previous[router][destination].next
        ) {
          next[router][destination] = { dist: best, next: via };
        }
      }
    }

    tables = next;
    steps.push({ title: `Iteration ${iteration}`, tables: clone(tables), calcs, changed });
    if (!changed) {
      converged = true;
      break;
    }
  }

  return {
    steps,
    iterations: steps.slice(1).filter((step) => step.changed).length,
    converged,
  };
}

export function pathFrom(table: Table, src: string, dst: string): string[] {
  if (!table[src]?.[dst] || !Number.isFinite(table[src][dst].dist)) return [];
  const path = [src];
  const visited = new Set(path);
  let current = src;

  while (current !== dst && path.length < Object.keys(table).length + 1) {
    const next = table[current]?.[dst]?.next;
    if (!next || next === "-" || visited.has(next)) return [];
    path.push(next);
    visited.add(next);
    current = next;
  }

  return current === dst ? path : [];
}
