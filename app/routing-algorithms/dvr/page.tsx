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
import {
  diffTables,
  explainDvr,
  poisonedAds,
  splitHorizonAds,
} from "../../../lib/routing/explain";
import { STATE_COLORS } from "../../../lib/routing/colors";
import {
  fmt,
  neighbors,
  sampleGraph,
  validate,
  type Graph,
} from "../../../lib/routing/graph";
import {
  pathFrom,
  runDVR,
  type DvrPolicy,
  type Table,
} from "../../../lib/routing/dvr";

const countGraph: Graph = {
  nodes: ["A", "B", "C"],
  edges: [
    { a: "A", b: "B", cost: 1 },
    { a: "B", b: "C", cost: 1 },
  ],
};

const edgeKey = (edge: { a: string; b: string }) =>
  [edge.a, edge.b].sort().join("|");

const legend: LegendItem[] = [
  { color: STATE_COLORS.current, label: "Router updated this step" },
  { color: STATE_COLORS.examining, label: "Neighbour being inspected" },
  { color: STATE_COLORS.final, label: "Selected final route" },
  { color: STATE_COLORS.inactive, label: "Unchanged router" },
  { color: STATE_COLORS.rejected, label: "Failed link", dashed: true },
];

type Scenario = {
  run: ReturnType<typeof runDVR>;
  before: Table | null;
  after: Graph;
};

function hasIncreasingFiniteMetric(steps: Scenario["run"]["steps"]): boolean {
  return steps.slice(1).some((step, index) => {
    const previous = steps[index].tables;
    return Object.entries(step.tables).some(([router, destinations]) =>
      Object.entries(destinations).some(([dest, route]) => {
        const oldMetric = previous[router]?.[dest]?.dist;
        return (
          Number.isFinite(oldMetric) &&
          Number.isFinite(route.dist) &&
          route.dist > oldMetric
        );
      }),
    );
  });
}

export default function DVRPage() {
  const [graph, setGraph] = useState<Graph>(sampleGraph);
  const [policy, setPolicy] = useState<DvrPolicy>("none");
  const [countDemo, setCountDemo] = useState(false);
  const [failedKey, setFailedKey] = useState("");
  const [sourceChoice, setSourceChoice] = useState("A");
  const [destinationChoice, setDestinationChoice] = useState("E");
  const [focus, setFocus] = useState("");
  const baseGraph = countDemo ? countGraph : graph;
  const errors = countDemo ? [] : validate(graph);
  const selectedFailure = countDemo
    ? countGraph.edges[1]
    : graph.edges.find((edge) => edgeKey(edge) === failedKey);
  const source = baseGraph.nodes.includes(sourceChoice)
    ? sourceChoice
    : (baseGraph.nodes[0] ?? "");
  const destination = baseGraph.nodes.includes(destinationChoice)
    ? destinationChoice
    : (baseGraph.nodes[baseGraph.nodes.length - 1] ?? "");
  const focusRouter = baseGraph.nodes.includes(focus) ? focus : "";

  const scenario = useMemo<Scenario | null>(() => {
    if (errors.length) return null;
    const poison = policy === "poison-reverse";
    if (!selectedFailure) {
      return {
        run: runDVR(baseGraph, poison, undefined, undefined, policy),
        before: null,
        after: baseGraph,
      };
    }

    const settled = runDVR(baseGraph, poison, undefined, undefined, policy);
    const before = settled.steps[settled.steps.length - 1].tables;
    const after: Graph = {
      nodes: baseGraph.nodes,
      edges: baseGraph.edges.filter((edge) => edge !== selectedFailure),
    };
    return {
      run: runDVR(
        after,
        poison,
        before,
        Math.max(12, baseGraph.nodes.length * 3),
        policy,
      ),
      before,
      after,
    };
  }, [baseGraph, errors.length, policy, selectedFailure]);

  const steps = scenario?.run.steps;
  const total = steps?.length ?? 1;
  const stepper = useStepper(total);
  const resetStepper = stepper.reset;
  useEffect(() => {
    resetStepper();
  }, [graph, policy, countDemo, failedKey, resetStepper]);

  const step = steps?.[stepper.i];
  const last = steps?.[steps.length - 1];
  const currentGraph = scenario?.after ?? baseGraph;
  const previousTables =
    stepper.i > 0 ? steps?.[stepper.i - 1].tables ?? null : scenario?.before ?? null;
  const changes = step ? diffTables(previousTables, step.tables) : [];
  const changedCells = new Map(
    changes.map((item) => [`${item.router}|${item.dest}`, item]),
  );
  const updatedRouters = [...new Set(changes.map((item) => item.router))];
  const focusNeighbours = focusRouter
    ? neighbors(currentGraph, focusRouter).map((neighbor) => neighbor.id)
    : [];
  const finalPath =
    last && source && destination
      ? pathFrom(last.tables, source, destination)
      : [];
  const pathEdges: [string, string][] = finalPath
    .slice(1)
    .map((node, index) => [finalPath[index], node]);

  const linkPairs = currentGraph.edges.flatMap((edge) => [
    { from: edge.a, to: edge.b },
    { from: edge.b, to: edge.a },
  ]);
  const focusPairs = focusRouter
    ? neighbors(currentGraph, focusRouter).map((neighbor) => ({
        from: neighbor.id,
        to: focusRouter,
      }))
    : linkPairs;
  const [pairIndex, setPairIndex] = useState(0);
  const arrowInterval = Math.max(250, Math.round(700 / stepper.speed));
  useEffect(() => {
    if (!focusPairs.length) return;
    const timer = setInterval(
      () => setPairIndex((value) => value + 1),
      arrowInterval,
    );
    return () => clearInterval(timer);
  }, [arrowInterval, focusPairs.length]);
  const arrow =
    stepper.i > 0 && focusPairs.length
      ? focusPairs[pairIndex % focusPairs.length]
      : undefined;

  const previousStepTables =
    stepper.i > 0 ? steps?.[stepper.i - 1].tables : undefined;
  const policyAds =
    previousStepTables && policy === "poison-reverse"
      ? poisonedAds(currentGraph, previousStepTables)
      : previousStepTables && policy === "split-horizon"
        ? splitHorizonAds(currentGraph, previousStepTables)
        : [];
  const explanation = explainDvr(
    currentGraph,
    steps ?? [],
    stepper.i,
    policy,
    scenario?.before ?? null,
    scenario?.run.converged ?? false,
    focusRouter,
  );
  const calculations = step
    ? step.calcs.filter(
        (line) =>
          !focusRouter || stepper.i === 0 || line.startsWith(`D${focusRouter}(`),
      )
    : [];
  const isCountToInfinity = Boolean(
    selectedFailure &&
      scenario &&
      !scenario.run.converged &&
      hasIncreasingFiniteMetric(scenario.run.steps),
  );
  const summaryPoints: string[] = [];
  if (scenario && last) {
    summaryPoints.push(
      `Each router exchanged distance information only with its direct neighbours; the run used ${scenario.run.iterations} changing update round(s).`,
      "Each entry is selected using D_x(y) = min over neighbours v of [c(x,v) + D_v(y)].",
      finalPath.length
        ? `${source} reaches ${destination} by ${finalPath.join(" → ")} at cost ${fmt(last.tables[source][destination].dist)}.`
        : `${destination} is unreachable from ${source} in the final routing table.`,
    );
    if (selectedFailure) {
      summaryPoints.push(
        `The ${selectedFailure.a}–${selectedFailure.b} link failed. Routers detect local link failures and share the changed information in later updates.`,
        isCountToInfinity
          ? "The metric increased across update rounds without settling: this run demonstrates count-to-infinity."
          : scenario.run.converged
            ? "The routing tables converged after the failure."
            : "The update limit was reached before the tables converged.",
      );
    }
    if (policy === "split-horizon") {
      summaryPoints.push(
        "Split Horizon omits an advertisement back to the neighbour from which that route was learned.",
      );
    } else if (policy === "poison-reverse") {
      summaryPoints.push(
        "Poison Reverse sends the route back with an infinite metric instead of omitting the advertisement.",
      );
    } else {
      summaryPoints.push(
        "No loop-prevention policy is active; stale routes can be advertised back to the neighbour that supplied them.",
      );
    }
  }

  const selectClass = "nc-surface nc-text rounded border nc-border px-2 py-1";
  const poisonEnabled = policy === "poison-reverse";

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <BackNav />
        <h1 className="nc-section-title">
          <Term k="distance-vector">Distance Vector Routing</Term> (
          <Term k="bellman-ford">Bellman-Ford</Term>)
        </h1>
        <p className="nc-muted">
          D<sub>x</sub>(y) = min<sub>v</sub> [ c(x,v) + D<sub>v</sub>(y) ] ·
          Select a router in the diagram or routing tables to inspect it.
        </p>
      </header>

      <section className="nc-card flex flex-col gap-3 p-4" aria-label="DVR demonstrations">
        <h2 className="font-semibold">Loop-prevention demonstration</h2>
        <fieldset className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <legend className="sr-only">Choose a routing update policy</legend>
          {(
            [
              ["none", "No protection"],
              ["split-horizon", "Split Horizon"],
              ["poison-reverse", "Poison Reverse"],
            ] as const
          ).map(([value, label]) => (
            <label key={value} className="flex items-center gap-2">
              <input
                type="radio"
                name="dvr-policy"
                value={value}
                checked={policy === value}
                onChange={() => setPolicy(value)}
              />
              {label}
            </label>
          ))}
        </fieldset>
        <p className="nc-muted text-sm">
          Split Horizon omits a route when sending an update back to the
          neighbour that supplied it. Poison Reverse instead advertises that
          route with metric ∞. The modes are shown separately so their different
          update behavior is visible.
        </p>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <label>
            <input
              type="checkbox"
              checked={countDemo}
              onChange={(event) => setCountDemo(event.target.checked)}
            />{" "}
            <Term k="count-to-infinity">Count-to-Infinity</Term> demonstration
            (A–B–C, B–C fails)
          </label>
          <label className="flex flex-wrap items-center gap-2">
            Fail a link:
            <select
              className={selectClass}
              value={!countDemo && selectedFailure ? edgeKey(selectedFailure) : ""}
              onChange={(event) => setFailedKey(event.target.value)}
              disabled={countDemo}
            >
              <option value="">None</option>
              {graph.edges.map((edge) => (
                <option key={edgeKey(edge)} value={edgeKey(edge)}>
                  {edge.a}–{edge.b} (cost {edge.cost})
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {!countDemo && <GraphEditor graph={graph} onChange={setGraph} />}
      {errors.length > 0 && (
        <p className="text-sm text-red-600" role="alert">
          Fix the network configuration to run the algorithm: {errors.join(" ")}
        </p>
      )}

      {scenario && step && (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-3">
              <Topology
                nodes={baseGraph.nodes}
                edges={baseGraph.edges.map((edge) => ({
                  a: edge.a,
                  b: edge.b,
                  label: String(edge.cost),
                }))}
                arrow={arrow}
                failedEdges={
                  selectedFailure
                    ? [[selectedFailure.a, selectedFailure.b]]
                    : []
                }
                highlightEdges={stepper.done ? pathEdges : []}
                currentNodes={updatedRouters}
                examiningNodes={focusNeighbours}
                finalNodes={stepper.done ? finalPath : []}
                selectedNode={focusRouter || undefined}
                onNodeClick={(node) =>
                  setFocus((current) => (current === node ? "" : node))
                }
              />
              <Legend items={legend} />
              <Controls s={stepper} total={total} />
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <label htmlFor="dvr-source">Path from</label>
                <select
                  id="dvr-source"
                  className={selectClass}
                  value={source}
                  onChange={(event) => setSourceChoice(event.target.value)}
                >
                  {baseGraph.nodes.map((node) => (
                    <option key={node}>{node}</option>
                  ))}
                </select>
                <label htmlFor="dvr-destination">to</label>
                <select
                  id="dvr-destination"
                  className={selectClass}
                  value={destination}
                  onChange={(event) => setDestinationChoice(event.target.value)}
                >
                  {baseGraph.nodes.map((node) => (
                    <option key={node}>{node}</option>
                  ))}
                </select>
                <b>
                  {finalPath.length
                    ? `${finalPath.join(" → ")} (cost ${fmt(last!.tables[source][destination].dist)})`
                    : "unreachable"}
                </b>
              </div>
            </div>
            <ExplanationPanel
              explanation={explanation}
              stepLabel={`${step.title} · step ${stepper.i + 1} of ${total}`}
            />
          </div>

          <section aria-label="Routing tables" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-bold" aria-live="polite">
                Routing tables: {step.title}
              </h2>
              <span className="nc-muted text-xs">
                Highlighted cells changed since the previous step.
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {baseGraph.nodes.map((router) => (
                <div
                  key={router}
                  className="nc-card overflow-x-auto p-3"
                  style={{
                    borderColor: updatedRouters.includes(router)
                      ? STATE_COLORS.current
                      : focusRouter === router
                        ? "var(--nc-accent)"
                        : undefined,
                  }}
                >
                  <button
                    type="button"
                    className="nc-focus mb-1 flex w-full items-center justify-between rounded font-semibold"
                    onClick={() =>
                      setFocus((current) => (current === router ? "" : router))
                    }
                    aria-pressed={focusRouter === router}
                  >
                    <span>Router {router}</span>
                    <span className="nc-muted text-xs font-normal">
                      {updatedRouters.includes(router)
                        ? "updated"
                        : focusRouter === router
                          ? "inspecting"
                          : ""}
                    </span>
                  </button>
                  <table className="w-full text-sm">
                    <thead className="nc-muted">
                      <tr>
                        <th align="left">Destination</th>
                        <th>Cost</th>
                        <th>
                          <Term k="next-hop">Next hop</Term>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {baseGraph.nodes.map((node) => {
                        const change = changedCells.get(`${router}|${node}`);
                        const route = step.tables[router][node];
                        return (
                          <tr
                            key={node}
                            style={{
                              backgroundColor: change
                                ? "color-mix(in srgb, #eab308 28%, transparent)"
                                : undefined,
                            }}
                          >
                            <td>{node}</td>
                            <td align="center">
                              {fmt(route.dist)}
                              {change && change.oldDist !== change.newDist && (
                                <span className="nc-muted text-[10px]">
                                  {" "}
                                  (was {fmt(change.oldDist)})
                                </span>
                              )}
                            </td>
                            <td align="center">
                              {route.next}
                              {change && change.oldNext !== change.newNext && (
                                <span className="nc-muted text-[10px]">
                                  {" "}
                                  (was {change.oldNext})
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <details open className="nc-card min-w-0 p-4">
              <summary className="cursor-pointer font-semibold">
                Bellman-Ford calculations
                {focusRouter ? ` (router ${focusRouter} only)` : ""}
              </summary>
              <ul className="mt-2 max-h-72 space-y-1 overflow-auto break-words font-mono text-xs">
                {calculations.map((line, index) => (
                  <li key={index}>{line}</li>
                ))}
              </ul>
            </details>

            <section className="nc-card flex flex-col gap-2 p-4 text-sm">
              <h2 className="font-bold">
                Update policy:{" "}
                {policy === "none"
                  ? "No protection"
                  : policy === "split-horizon"
                    ? "Split Horizon"
                    : "Poison Reverse"}
              </h2>
              <p className="nc-muted">
                {policy === "none"
                  ? "Routes are advertised normally, including back to the neighbour from which they were learned."
                  : policy === "split-horizon"
                    ? "A route learned from a neighbour is omitted when sending an update back to that neighbour."
                    : "A route learned from a neighbour is explicitly advertised back to it with metric ∞."}
              </p>
              {policyAds.length ? (
                <ul className="max-h-40 space-y-1 overflow-auto font-mono text-xs">
                  {policyAds.map((ad, index) => (
                    <li
                      key={`${ad.from}-${ad.to}-${ad.dest}-${index}`}
                      style={{
                        color: poisonEnabled
                          ? STATE_COLORS.rejected
                          : STATE_COLORS.examining,
                      }}
                    >
                      {ad.from} → {ad.to}: destination {ad.dest}{" "}
                      {poisonEnabled
                        ? "advertised with metric ∞"
                        : "omitted from the update"}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs">
                  {stepper.i === 0
                    ? "Policy effects appear when routers exchange updates."
                    : "No route to this neighbour needed this policy in the current update."}
                </p>
              )}
            </section>
          </div>

          <section className="nc-card overflow-x-auto p-4" aria-label="Cost history">
            <h2 className="mb-2 font-bold">
              Cost history: {source} → {destination}
            </h2>
            <table className="w-full text-sm">
              <thead className="nc-muted">
                <tr>
                  <th align="left">Step</th>
                  <th align="left">Cost</th>
                  <th align="left">Next hop</th>
                </tr>
              </thead>
              <tbody>
                {steps.map((item, index) => (
                  <tr
                    key={index}
                    style={{
                      background:
                        index === stepper.i ? "var(--nc-accent-soft)" : undefined,
                    }}
                  >
                    <td>{item.title}</td>
                    <td>{fmt(item.tables[source]?.[destination]?.dist ?? Infinity)}</td>
                    <td>{item.tables[source]?.[destination]?.next ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {isCountToInfinity && (
              <p className="mt-2 text-sm" style={{ color: STATE_COLORS.rejected }}>
                Metrics are increasing after the failure: this run demonstrates{" "}
                <Term k="count-to-infinity">count-to-infinity</Term>.
              </p>
            )}
          </section>

          <div className="nc-card p-4 text-sm">
            <b>Changing iterations:</b> {scenario.run.iterations} ·{" "}
            <b>Status:</b>{" "}
            {scenario.run.converged
              ? "Converged"
              : isCountToInfinity
                ? "Count-to-Infinity is still in progress"
                : "Iteration limit reached before convergence"}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <FormulaCard
              title="Bellman-Ford equation"
              formula={
                <>
                  D<sub>x</sub>(y) = min<sub>v ∈ N(x)</sub> [ c(x,v) + D
                  <sub>v</sub>(y) ]
                </>
              }
              symbols={[
                {
                  symbol: <>D<sub>x</sub>(y)</>,
                  meaning: "least known cost from router x to destination y",
                },
                { symbol: "N(x)", meaning: "the direct neighbours of router x" },
                { symbol: "c(x,v)", meaning: "cost of the direct link to neighbour v" },
                { symbol: <>D<sub>v</sub>(y)</>, meaning: "the distance to y advertised by v" },
              ]}
              example={explanation.changes.find((line) => line.startsWith("D"))}
            />
            <LearningSummary
              done={stepper.done}
              title="What this run demonstrates"
              ok={scenario.run.converged}
              status={
                scenario.run.converged
                  ? `The routing tables converged after ${scenario.run.iterations} changing round(s).`
                  : "The routing tables are still changing at the iteration limit."
              }
              points={summaryPoints}
            />
          </div>
        </>
      )}
    </div>
  );
}
