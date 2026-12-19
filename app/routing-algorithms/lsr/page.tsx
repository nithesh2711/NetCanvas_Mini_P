"use client";

import { useEffect, useMemo, useState } from "react";
import BackNav from "../../../components/routing/BackNav";
import ExplanationPanel from "../../../components/routing/ExplanationPanel";
import FormulaCard from "../../../components/routing/FormulaCard";
import GraphEditor from "../../../components/routing/GraphEditor";
import LearningSummary from "../../../components/routing/LearningSummary";
import Legend, { type LegendItem } from "../../../components/routing/Legend";
import { useStepper } from "../../../components/routing/Stepper";
import Controls from "../../../components/routing/Stepper";
import Term from "../../../components/routing/Term";
import Topology from "../../../components/routing/Topology";
import { STATE_COLORS } from "../../../lib/routing/colors";
import {
  connectedComponents,
  explainDijkstra,
  explainFlood,
  lsdbAt,
} from "../../../lib/routing/explain";
import {
  fmt,
  neighbors,
  sampleGraph,
  validate,
  type Graph,
} from "../../../lib/routing/graph";
import {
  dijkstra,
  flood,
  makeLSPs,
  nextHop,
  pathTo,
} from "../../../lib/routing/lsr";

const legend: LegendItem[] = [
  { color: STATE_COLORS.current, label: "Receiving / selected router" },
  { color: STATE_COLORS.examining, label: "Sending / examined neighbour" },
  { color: STATE_COLORS.final, label: "Visited · shortest-path tree" },
  { color: STATE_COLORS.inactive, label: "Unvisited" },
  { color: STATE_COLORS.rejected, label: "Duplicate LSP discarded", dashed: true },
];

export default function LSRPage() {
  const [graph, setGraph] = useState<Graph>(sampleGraph);
  const [sourceChoice, setSourceChoice] = useState("A");
  const [inspectChoice, setInspectChoice] = useState("");
  const errors = validate(graph);
  const source = graph.nodes.includes(sourceChoice)
    ? sourceChoice
    : (graph.nodes[0] ?? "");
  const inspectRouter = graph.nodes.includes(inspectChoice)
    ? inspectChoice
    : source;

  const data = useMemo(() => {
    if (errors.length || !source) return null;
    const lsps = makeLSPs(graph);
    const flooding = flood(graph, lsps);
    const shortestPaths = dijkstra(graph, source);
    return { lsps, flooding, shortestPaths };
  }, [errors.length, graph, source]);

  const floodSteps = data?.flooding.steps ?? [];
  const rows = data?.shortestPaths.rows ?? [];
  const floodCount = floodSteps.length;
  const dijkstraCount = rows.length;
  const total = Math.max(floodCount + dijkstraCount, 1);
  const stepper = useStepper(total, 900);
  const resetStepper = stepper.reset;
  useEffect(() => {
    resetStepper();
  }, [graph, source, resetStepper]);

  const inFlood = stepper.i < floodCount;
  const floodStep = inFlood ? floodSteps[stepper.i] : undefined;
  const dijkstraIndex = stepper.i - floodCount;
  const dijkstraRow = !inFlood ? rows[dijkstraIndex] : undefined;
  const finalRow = rows[rows.length - 1];
  const shown = dijkstraRow ?? (stepper.done ? finalRow : undefined);
  const components = connectedComponents(graph);
  const componentFor = (node: string) =>
    components.find((component) => component.includes(node)) ?? [];
  const database = data
    ? lsdbAt(
        graph.nodes,
        data.lsps,
        floodSteps,
        inFlood ? stepper.i : floodCount - 1,
      )
    : {};
  const inspectedDb = database[inspectRouter] ?? {};
  const examined = dijkstraRow
    ? neighbors(graph, dijkstraRow.chosen)
        .map((neighbor) => neighbor.id)
        .filter((node) => !dijkstraRow.visited.includes(node))
    : [];

  const treeEdges: [string, string][] = [];
  if (shown) {
    for (const node of graph.nodes) {
      if (shown.pred[node] !== "-" && shown.visited.includes(node)) {
        treeEdges.push([shown.pred[node], node]);
      }
    }
  }
  const finalTree: [string, string][] = [];
  if (finalRow) {
    for (const node of graph.nodes) {
      if (finalRow.pred[node] !== "-") finalTree.push([finalRow.pred[node], node]);
    }
  }

  const explanation =
    data &&
    (inFlood
      ? explainFlood(graph, data.lsps, floodSteps, stepper.i)
      : explainDijkstra(graph, rows, dijkstraIndex, source));

  const initialDistances = Object.fromEntries(
    graph.nodes.map((node) => [node, node === source ? 0 : Infinity]),
  );
  const changedCell = (rowIndex: number, node: string) => {
    const previous =
      rowIndex === 0 ? initialDistances[node] : rows[rowIndex - 1].dist[node];
    return rows[rowIndex].dist[node] !== previous;
  };

  const duplicates = floodSteps.filter((step) => step.kind === "dup").length;
  const accepted = floodSteps.filter((step) => step.kind === "accept").length;
  const sourceComponent = componentFor(source);
  const reachable = graph.nodes.filter(
    (node) =>
      node !== source &&
      Number.isFinite(data?.shortestPaths.dist[node]),
  );
  const summaryPoints: string[] = [];
  if (data && finalRow) {
    summaryPoints.push(
      `The topology has ${components.length} connected component(s). LSPs are flooded within each component; separate components do not exchange packets.`,
      `There were ${accepted} accepted and ${duplicates} duplicate/outdated LSP transmissions. Each router's LSDB contains information from its own connected component (${sourceComponent.length} router(s) in the component containing ${source}).`,
      `Dijkstra finalized ${finalRow.visited.length} reachable router(s) from source ${source}; routers in other components are unreachable from this source.`,
      reachable.length
        ? `Example: ${source} → ${reachable[reachable.length - 1]} costs ${fmt(data.shortestPaths.dist[reachable[reachable.length - 1]])} via ${pathTo(data.shortestPaths.pred, source, reachable[reachable.length - 1]).join(" → ")}.`
        : `${source} cannot reach any other router.`,
      "The predecessor entries form a shortest-path tree for the source within its connected component.",
    );
  }

  const selectClass = "nc-surface nc-text rounded border nc-border px-2 py-1";

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <BackNav />
        <h1 className="nc-section-title">
          <Term k="lsp">Link State Routing</Term> (
          <Term k="dijkstra">Dijkstra</Term>)
        </h1>
        <p className="nc-muted">
          Flood link-state packets within connected components, inspect each
          router&apos;s LSDB, then calculate shortest paths from a selected source.
        </p>
      </header>

      <GraphEditor graph={graph} onChange={setGraph} />
      {errors.length > 0 && (
        <p className="text-sm text-red-600" role="alert">
          Fix the network configuration to run the algorithm: {errors.join(" ")}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <label htmlFor="lsr-source">Dijkstra source router:</label>
        <select
          id="lsr-source"
          className={selectClass}
          value={source}
          onChange={(event) => setSourceChoice(event.target.value)}
        >
          {graph.nodes.map((node) => (
            <option key={node}>{node}</option>
          ))}
        </select>
      </div>

      {data && explanation && (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-3">
              <Topology
                nodes={graph.nodes}
                edges={graph.edges.map((edge) => ({
                  a: edge.a,
                  b: edge.b,
                  label: String(edge.cost),
                }))}
                arrow={
                  floodStep
                    ? { from: floodStep.from, to: floodStep.to }
                    : undefined
                }
                packet={
                  floodStep
                    ? {
                        id: stepper.i,
                        from: floodStep.from,
                        to: floodStep.to,
                        label: `LSP ${floodStep.origin}#${floodStep.seq}`,
                        seconds: Math.max(0.25, (stepper.delay / 1000) * 0.8),
                      }
                    : undefined
                }
                currentNodes={
                  floodStep
                    ? [floodStep.to]
                    : dijkstraRow
                      ? [dijkstraRow.chosen]
                      : []
                }
                examiningNodes={
                  floodStep ? [floodStep.from] : examined
                }
                finalNodes={shown?.visited ?? []}
                highlightEdges={treeEdges}
                examiningEdges={
                  floodStep
                    ? [[floodStep.from, floodStep.to]]
                    : dijkstraRow
                      ? examined.map(
                          (node): [string, string] => [dijkstraRow.chosen, node],
                        )
                      : []
                }
                rejectedEdges={
                  floodStep?.kind === "dup"
                    ? [[floodStep.from, floodStep.to]]
                    : []
                }
                selectedNode={inspectRouter}
                onNodeClick={(node) =>
                  setInspectChoice((current) => (current === node ? "" : node))
                }
                nodeLabel={(node) =>
                  inFlood
                    ? `${Object.keys(database[node] ?? {}).length}/${componentFor(node).length} LSPs`
                    : shown
                      ? `D=${fmt(shown.dist[node])}`
                      : undefined
                }
              />
              <Legend items={legend} />
              <Controls s={stepper} total={total} />
            </div>
            <ExplanationPanel
              explanation={explanation}
              stepLabel={`${inFlood ? "Flooding" : "Dijkstra"} · step ${stepper.i + 1} of ${total}`}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section
              className="nc-card flex min-w-0 flex-col gap-2 p-4"
              aria-label="Link state database"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold">
                  <Term k="lsdb">Link State Database</Term> of {inspectRouter}
                </h2>
                <select
                  className={selectClass}
                  aria-label="Router whose database is shown"
                  value={inspectRouter}
                  onChange={(event) => setInspectChoice(event.target.value)}
                >
                  {graph.nodes.map((node) => (
                    <option key={node}>{node}</option>
                  ))}
                </select>
              </div>
              <p className="nc-muted text-xs">
                {Object.keys(inspectedDb).length} of {componentFor(inspectRouter).length} LSPs
                known in this router&apos;s connected component. An LSP cannot
                cross a disconnected component boundary.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="nc-muted">
                    <tr>
                      <th align="left">LSP from</th>
                      <th align="left">Sequence</th>
                      <th align="left">Neighbours (cost)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {componentFor(inspectRouter).map((origin) => {
                      const lsp = inspectedDb[origin];
                      const justStored =
                        floodStep?.kind === "accept" &&
                        floodStep.to === inspectRouter &&
                        floodStep.origin === origin;
                      return (
                        <tr
                          key={origin}
                          style={{
                            backgroundColor: justStored
                              ? "color-mix(in srgb, #eab308 28%, transparent)"
                              : undefined,
                          }}
                        >
                          <td>{origin}</td>
                          <td>{lsp?.seq ?? "not received"}</td>
                          <td>
                            {lsp
                              ? lsp.links
                                  .map((link) => `${link.id} (${link.cost})`)
                                  .join(", ") || "no links"
                              : "not received yet"}
                            {justStored ? " · just stored" : ""}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="nc-muted text-xs">
                Connected component: {componentFor(inspectRouter).join(", ") || "none"}
              </p>
            </section>

            <div className="flex min-w-0 flex-col gap-3">
              <details className="nc-card p-4">
                <summary className="cursor-pointer font-semibold">
                  LSPs originated by routers in this component
                </summary>
                <ul className="mt-2 space-y-1 font-mono text-xs">
                  {(data.lsps.filter((lsp) =>
                    componentFor(inspectRouter).includes(lsp.origin),
                  )).map((lsp) => (
                    <li key={lsp.origin}>
                      LSP {lsp.origin} (seq {lsp.seq}):{" "}
                      {lsp.links
                        .map((link) => `${link.id}=${link.cost}`)
                        .join(", ") || "no links"}
                    </li>
                  ))}
                </ul>
              </details>
              {dijkstraRow && (
                <section className="nc-card space-y-2 p-4 text-sm">
                  <h2 className="font-bold">Dijkstra iteration</h2>
                  <p>
                    Selected <b>{dijkstraRow.chosen}</b> with distance{" "}
                    {fmt(dijkstraRow.dist[dijkstraRow.chosen])}. Visited:{" "}
                    {dijkstraRow.visited.join(", ")}.
                  </p>
                  <ul className="space-y-1 break-words font-mono text-xs">
                    {dijkstraRow.notes.length ? (
                      dijkstraRow.notes.map((note, index) => (
                        <li key={index}>{note}</li>
                      ))
                    ) : (
                      <li>No unvisited neighbours to relax.</li>
                    )}
                  </ul>
                </section>
              )}
              {inFlood && (
                <p className="nc-card nc-muted p-4 text-sm">
                  Dijkstra begins after the LSP flooding phase. Flooding is
                  confined to each connected component.
                </p>
              )}
            </div>
          </div>

          <section className="nc-card overflow-x-auto p-4">
            <h2 className="mb-2 font-bold">
              Dijkstra iterations from {source}
            </h2>
            <table className="w-full text-sm">
              <thead className="nc-muted">
                <tr>
                  <th align="left">Iteration</th>
                  <th align="left">Selected router</th>
                  {graph.nodes.map((node) => (
                    <th key={node}>
                      D({node}), <Term k="predecessor">p</Term>({node})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="nc-muted">
                  <td>Init</td>
                  <td>–</td>
                  {graph.nodes.map((node) => (
                    <td key={node} align="center">
                      {fmt(initialDistances[node])}, -
                    </td>
                  ))}
                </tr>
                {rows.map((row, index) => (
                  <tr
                    key={row.chosen}
                    style={{
                      background:
                        !inFlood && dijkstraIndex === index
                          ? "var(--nc-accent-soft)"
                          : undefined,
                    }}
                  >
                    <td>{index + 1}</td>
                    <td>{row.chosen}</td>
                    {graph.nodes.map((node) => (
                      <td
                        key={node}
                        align="center"
                        style={{
                          backgroundColor: changedCell(index, node)
                            ? "color-mix(in srgb, #eab308 28%, transparent)"
                            : undefined,
                        }}
                      >
                        {row.visited.includes(node) ? "✓ " : ""}
                        {fmt(row.dist[node])}, {row.pred[node]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="nc-muted mt-2 text-xs">
              Yellow cells changed in that iteration; the highlighted row is
              the current Dijkstra step. Unvisited nodes in other components
              remain unreachable from this source.
            </p>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section
              className="nc-card flex flex-col gap-2 p-4"
              aria-label="Shortest-path tree"
            >
              <h2 className="font-bold">
                <Term k="spt">Shortest-path tree</Term> rooted at {source}
              </h2>
              {stepper.done && finalRow ? (
                <>
                  <Topology
                    nodes={graph.nodes}
                    edges={graph.edges
                      .filter((edge) =>
                        finalTree.some(
                          ([parent, child]) =>
                            (parent === edge.a && child === edge.b) ||
                            (parent === edge.b && child === edge.a),
                        ),
                      )
                      .map((edge) => ({
                        a: edge.a,
                        b: edge.b,
                        label: String(edge.cost),
                      }))}
                    highlightEdges={finalTree}
                    currentNodes={[source]}
                    finalNodes={finalRow.visited.filter((node) => node !== source)}
                    nodeLabel={(node) => `D=${fmt(data.shortestPaths.dist[node])}`}
                    height={260}
                    ariaLabel={`Shortest-path tree rooted at ${source}`}
                  />
                  <ul className="font-mono text-xs">
                    {finalTree.map(([parent, child]) => (
                      <li key={`${parent}-${child}`}>
                        {parent} → {child}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="nc-muted text-sm">
                  The final tree appears when the simulation reaches its last
                  step. The main diagram shows the tree being built.
                </p>
              )}
            </section>

            <section className="nc-card overflow-x-auto p-4">
              <h2 className="mb-2 font-bold">Final routing table of {source}</h2>
              <table className="w-full text-sm">
                <thead className="nc-muted">
                  <tr>
                    <th align="left">Destination</th>
                    <th align="left">Cost</th>
                    <th align="left">Next hop</th>
                    <th align="left">Full path</th>
                  </tr>
                </thead>
                <tbody>
                  {graph.nodes
                    .filter((node) => node !== source)
                    .map((node) => (
                      <tr key={node}>
                        <td>{node}</td>
                        <td>{fmt(data.shortestPaths.dist[node])}</td>
                        <td>{nextHop(data.shortestPaths.pred, source, node)}</td>
                        <td>
                          {pathTo(data.shortestPaths.pred, source, node).join(" → ") ||
                            "unreachable"}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              <p className="mt-2 text-sm">
                Dijkstra iterations: {dijkstraCount} · LSPs originated:{" "}
                {data.lsps.length} · Connected components: {components.length}
              </p>
            </section>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <FormulaCard
              title="Dijkstra relaxation"
              formula={
                <>
                  D(v) = min [ D(u) + cost(u,v) ]
                </>
              }
              symbols={[
                { symbol: "D(v)", meaning: "best known distance from the source to v" },
                { symbol: "u", meaning: "the just-visited router with a direct link to v" },
                { symbol: "cost(u,v)", meaning: "cost of the link between u and v" },
                { symbol: "predecessor", meaning: "the previous router on the current best path" },
              ]}
              example={dijkstraRow?.notes[0]}
            />
            <LearningSummary
              done={stepper.done}
              title="What this run demonstrates"
              ok
              status={`The shortest-path calculation from ${source} is complete for its connected component.`}
              points={summaryPoints}
            />
          </div>
        </>
      )}
    </div>
  );
}
