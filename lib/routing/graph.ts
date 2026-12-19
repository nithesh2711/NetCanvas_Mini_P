export type Edge = { a: string; b: string; cost: number };
export type Graph = { nodes: string[]; edges: Edge[] };

export const sampleGraph: Graph = {
  nodes: ["A", "B", "C", "D", "E"],
  edges: [
    { a: "A", b: "B", cost: 2 },
    { a: "A", b: "C", cost: 5 },
    { a: "B", b: "C", cost: 1 },
    { a: "B", b: "D", cost: 4 },
    { a: "C", b: "D", cost: 2 },
    { a: "D", b: "E", cost: 3 },
  ],
};

export const fmt = (n: number) => (Number.isFinite(n) ? String(n) : "∞");

export function neighbors(g: Graph, n: string) {
  return g.edges
    .filter((e) => e.a === n || e.b === n)
    .map((e) => ({ id: e.a === n ? e.b : e.a, cost: e.cost }));
}

export function validate(g: Graph): string[] {
  const errs: string[] = [];
  if (g.nodes.length < 2) errs.push("Need at least 2 routers.");
  if (new Set(g.nodes).size !== g.nodes.length)
    errs.push("Router names must be unique.");

  const seen = new Set<string>();
  for (const e of g.edges) {
    if (!g.nodes.includes(e.a) || !g.nodes.includes(e.b))
      errs.push(`Link ${e.a}-${e.b} uses an unknown router.`);
    if (e.a === e.b) errs.push(`Link ${e.a}-${e.b} is a self loop.`);
    if (!Number.isFinite(e.cost) || !(e.cost > 0))
      errs.push(`Link ${e.a}-${e.b} needs a positive cost.`);
    const key = [e.a, e.b].sort().join("|");
    if (seen.has(key)) errs.push(`Duplicate link ${e.a}-${e.b}.`);
    seen.add(key);
  }
  return errs;
}
