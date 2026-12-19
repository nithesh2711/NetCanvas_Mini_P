"use client";

import { useEffect, useMemo, useState } from "react";
import BackNav from "../../../components/routing/BackNav";
import ExplanationPanel from "../../../components/routing/ExplanationPanel";
import FormulaCard from "../../../components/routing/FormulaCard";
import LearningSummary from "../../../components/routing/LearningSummary";
import Legend, { type LegendItem } from "../../../components/routing/Legend";
import { useStepper } from "../../../components/routing/Stepper";
import Controls from "../../../components/routing/Stepper";
import Term from "../../../components/routing/Term";
import Topology from "../../../components/routing/Topology";
import { STATE_COLORS } from "../../../lib/routing/colors";
import {
  explainPvr,
  pvrStateAt,
  whyBetter,
} from "../../../lib/routing/explain";
import {
  runPVR,
  sampleAS,
  type PvrEvent,
  type Route,
} from "../../../lib/routing/pvr";

const badge: Record<PvrEvent["result"], string> = {
  accepted: "text-green-600",
  "rejected-loop": "text-red-600",
  "rejected-policy": "text-orange-600",
  "not-better": "nc-muted",
};

const legend: LegendItem[] = [
  { color: STATE_COLORS.current, label: "Receiving AS" },
  { color: STATE_COLORS.examining, label: "Advertising AS" },
  { color: STATE_COLORS.final, label: "Selected route" },
  { color: STATE_COLORS.inactive, label: "Other AS" },
  { color: STATE_COLORS.rejected, label: "Rejected advertisement", dashed: true },
];

function compareRoutes(a: Route, b: Route): number {
  if (a.localPref !== b.localPref) return b.localPref - a.localPref;
  if (a.path.length !== b.path.length) return a.path.length - b.path.length;
  return a.from.localeCompare(b.from);
}

export default function PVRPage() {
  const graph = sampleAS;
  const [destination, setDestination] = useState("AS400");
  const [usePolicy, setUsePolicy] = useState(true);
  const [view, setView] = useState("AS100");
  const result = useMemo(
    () => runPVR(graph, destination, usePolicy),
    [graph, destination, usePolicy],
  );
  const total = Math.max(result.events.length, 1);
  const stepper = useStepper(total, 1100);
  const resetStepper = stepper.reset;
  useEffect(() => {
    resetStepper();
  }, [destination, usePolicy, resetStepper]);

  const event = result.events[stepper.i];
  const eventsUpToStep = result.events.slice(0, stepper.i + 1);
  const state = pvrStateAt(graph.nodes, result.events, destination, stepper.i);
  const explanation = explainPvr(
    event,
    stepper.i,
    total,
    destination,
    state,
  );
  const selected = result.best[view];
  const selectedEdges: [string, string][] = selected
    ? selected.path
        .slice(1)
        .map((node, index) => [selected.path[index], node])
    : [];
  const loopEvents = eventsUpToStep.filter(
    (item) => item.result === "rejected-loop",
  );
  const policyRejectCount = result.events.filter(
    (item) => item.result === "rejected-policy",
  ).length;
  const loopCount = result.events.filter(
    (item) => item.result === "rejected-loop",
  ).length;

  const candidates = [...(result.all[view] ?? [])].sort(compareRoutes);
  const bestRoute = result.best[view];
  const policyOverShortest = graph.nodes
    .map((node) => {
      const chosen = result.best[node];
      const shortest = [...(result.all[node] ?? [])].sort(
        (a, b) => a.path.length - b.path.length,
      )[0];
      return chosen &&
        shortest &&
        chosen.from !== "self" &&
        shortest.path.length < chosen.path.length
        ? { node, chosen, shortest }
        : null;
    })
    .find((item) => item !== null);

  const summaryPoints = [
    `The simulation processed ${result.events.length} advertisements over ${result.rounds} update round(s): ${result.events.filter((item) => item.result === "accepted").length} accepted, ${loopCount} rejected for loops, and ${policyRejectCount} rejected by export policy.`,
    selected
      ? `${view} selected [${selected.path.join(" ")}] to reach ${destination}; its next-hop AS is ${selected.from === "self" ? "local" : selected.from}.`
      : `${view} has no route to ${destination}.`,
    loopCount
      ? `${loopCount} advertisement(s) were rejected because the receiving AS already appeared in AS_PATH.`
      : "No advertisement in this run triggered loop rejection; the AS_PATH check was still applied.",
    policyOverShortest
      ? `${policyOverShortest.node} preferred a longer AS_PATH because of local policy: ${whyBetter(policyOverShortest.chosen, policyOverShortest.shortest)}.`
      : "The selected path happened to be shortest in this run; the simplified policy checks local preference before path length.",
    "This is a teaching model of BGP route selection, not a complete implementation of every BGP attribute.",
  ];

  const selectClass = "nc-surface nc-text rounded border nc-border px-2 py-1";

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <BackNav />
        <h1 className="nc-section-title">
          <Term k="as-path">Path Vector Routing</Term> (
          <Term k="bgp">BGP</Term>-style)
        </h1>
        <p className="nc-muted">
          Follow AS_PATH advertisements, loop checks, export policy, and route
          selection between autonomous systems.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex flex-wrap items-center gap-2">
          Destination network originates at
          <select
            className={selectClass}
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
          >
            {graph.nodes.map((node) => (
              <option key={node}>{node}</option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={usePolicy}
            onChange={(event) => setUsePolicy(event.target.checked)}
          />{" "}
          Apply simplified relationship policy (customer &gt; peer &gt;
          provider; valley-free export)
        </label>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-3">
          <Topology
            nodes={graph.nodes}
            nodeShape="as"
            ariaLabel="Autonomous system topology"
            edges={graph.links.map((link) => ({
              a: link.a,
              b: link.b,
              label:
                link.rel === "peer"
                  ? "peer"
                  : `${link.provider} → ${link.provider === link.a ? link.b : link.a}`,
            }))}
            arrow={event ? { from: event.from, to: event.to } : undefined}
            packet={
              event
                ? {
                    id: stepper.i,
                    from: event.from,
                    to: event.to,
                    label: "AS_PATH",
                    seconds: Math.max(0.25, (stepper.delay / 1000) * 0.8),
                  }
                : undefined
            }
            currentNodes={event ? [event.to] : []}
            examiningNodes={event ? [event.from] : []}
            finalNodes={stepper.done && selected ? selected.path : []}
            rejectedEdges={
              event && event.result.startsWith("rejected")
                ? [[event.from, event.to]]
                : []
            }
            highlightEdges={
              stepper.done
                ? selectedEdges
                : event?.result === "accepted"
                  ? [[event.from, event.to]]
                  : []
            }
            nodeLabel={(node) => (node === destination ? "origin" : undefined)}
          />
          <Legend items={legend} />
          <Controls s={stepper} total={total} />
          <p className="nc-muted text-xs">
            Link labels show AS relationships. The arrow shows the current
            advertisement; the final selected path is highlighted when the
            simulation completes.
          </p>
        </div>
        <ExplanationPanel
          explanation={explanation}
          stepLabel={`Advertisement ${Math.min(stepper.i + 1, total)} of ${total}`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section
          className="nc-card flex flex-col gap-2 p-4 text-sm"
          aria-label="AS path loop prevention"
        >
          <h2 className="font-bold">AS_PATH loop check</h2>
          <p className="nc-muted">
            Before accepting an advertisement, the receiving AS checks whether
            its own AS number already appears in the advertised path.
          </p>
          {event && (
            <p
              className="nc-surface-2 rounded-lg p-2 font-mono text-xs"
              style={{
                color: event.advPath.includes(event.to)
                  ? STATE_COLORS.rejected
                  : STATE_COLORS.final,
              }}
            >
              Is {event.to} in [{event.advPath.join(" ")}]?{" "}
              {event.advPath.includes(event.to)
                ? "Yes — reject the advertisement as a loop."
                : "No — this AS_PATH check does not find a loop."}
            </p>
          )}
          <p>
            Loop rejections so far: <b>{loopEvents.length}</b>
          </p>
          <ul className="max-h-40 space-y-1 overflow-auto text-xs">
            {loopEvents.length ? (
              loopEvents.map((item, index) => (
                <li key={`${item.round}-${index}`} className="text-red-600">
                  Round {item.round}: {item.from} → {item.to} [
                  {item.advPath.join(" ")}]
                </li>
              ))
            ) : (
              <li className="nc-muted">No loop rejection has occurred yet.</li>
            )}
          </ul>
        </section>

        <section className="nc-card flex flex-col gap-2 p-4 text-sm">
          <h2 className="font-bold">Advertisement details</h2>
          {event ? (
            <>
              <p>
                Round {event.round}: <b>{event.from}</b> advertises to{" "}
                <b>{event.to}</b>.
              </p>
              <p className="nc-surface-2 break-words rounded-lg p-2 font-mono text-xs">
                Advertised AS_PATH: [{event.advPath.join(" ")}]
              </p>
              {event.candidate && (
                <p className="nc-surface-2 break-words rounded-lg p-2 font-mono text-xs">
                  Candidate at {event.to}: [{event.candidate.join(" ")}] ·
                  local-pref {event.localPref}
                </p>
              )}
              <p className={`${badge[event.result]} font-semibold`}>
                {event.result.toUpperCase()}
              </p>
              <p>{event.reason}</p>
            </>
          ) : (
            <p className="nc-muted">
              No route advertisements were generated for this destination.
            </p>
          )}
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="nc-card max-h-72 overflow-auto p-4 text-sm">
          <h2 className="mb-1 font-semibold">Advertisement history</h2>
          <ol className="space-y-1 font-mono text-xs">
            {eventsUpToStep.map((item, index) => (
              <li key={`${item.round}-${index}`} className={badge[item.result]}>
                Round {item.round}: {item.from} → {item.to} [
                {item.advPath.join(" ")}] — {item.result}
              </li>
            ))}
          </ol>
        </section>

        <section
          className="nc-card overflow-x-auto p-4"
          aria-label="Routes known at this step"
        >
          <h2 className="mb-2 font-bold">Routes known at this step</h2>
          <table className="w-full text-sm">
            <thead className="nc-muted">
              <tr>
                <th align="left">AS</th>
                <th align="left">Best AS_PATH</th>
                <th align="left">Valid routes heard</th>
              </tr>
            </thead>
            <tbody>
              {graph.nodes.map((node) => {
                const best = state.best[node];
                const known = Object.entries(state.known[node] ?? {});
                const justAccepted =
                  event?.result === "accepted" && event.to === node;
                return (
                  <tr
                    key={node}
                    style={{
                      backgroundColor: justAccepted
                        ? "color-mix(in srgb, #16a34a 18%, transparent)"
                        : undefined,
                    }}
                  >
                    <td>{node}</td>
                    <td>{best ? best.path.join(" → ") : "no route yet"}</td>
                    <td className="text-xs">
                      {known
                        .map(([from, path]) => `via ${from}: [${path.join(" ")}]`)
                        .join(" | ") || "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </div>

      <section className="nc-card overflow-x-auto p-4">
        <h2 className="mb-2 font-bold">
          Final routes for destination {destination}
        </h2>
        <table className="w-full text-sm">
          <thead className="nc-muted">
            <tr>
              <th align="left">AS</th>
              <th align="left">Selected AS_PATH</th>
              <th align="left">Next-hop AS</th>
              <th align="left">Learned from</th>
              <th align="left">
                <Term k="local-pref">Local preference</Term>
              </th>
              <th align="left">Other valid routes</th>
            </tr>
          </thead>
          <tbody>
            {graph.nodes.map((node) => {
              const best = result.best[node];
              return (
                <tr
                  key={node}
                  style={{
                    background:
                      view === node ? "var(--nc-accent-soft)" : undefined,
                  }}
                >
                  <td>
                    <button
                      type="button"
                      className="nc-focus rounded font-semibold hover:underline"
                      onClick={() => setView(node)}
                      aria-pressed={view === node}
                    >
                      {node}
                    </button>
                  </td>
                  <td>{best ? best.path.join(" → ") : "no route"}</td>
                  <td>
                    {best ? (best.from === "self" ? "local" : best.from) : "—"}
                  </td>
                  <td>{best?.rel ?? "—"}</td>
                  <td>{best?.localPref ?? "—"}</td>
                  <td className="text-xs">
                    {(result.all[node] ?? [])
                      .map(
                        (route) =>
                          `[${route.path.join(" ")}] pref ${route.localPref}`,
                      )
                      .join(" | ") || "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-2 text-sm">
          Update rounds: {result.rounds} · Loop rejections: {loopCount} ·
          Policy rejections: {policyRejectCount}
        </p>
      </section>

      <section
        className="nc-card overflow-x-auto p-4"
        aria-label="Route selection at selected AS"
      >
        <h2 className="mb-1 font-bold">Route selection at {view}</h2>
        <p className="nc-muted mb-2 text-xs">
          Simplified order: highest local preference, then shortest AS_PATH,
          then the simulator&apos;s neighbour tie-break.
        </p>
        {candidates.length ? (
          <table className="w-full text-sm">
            <thead className="nc-muted">
              <tr>
                <th align="left">AS_PATH</th>
                <th align="left">Learned from</th>
                <th align="left">Local preference</th>
                <th align="left">Hops</th>
                <th align="left">Decision</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((route) => {
                const isBest = bestRoute?.from === route.from;
                return (
                  <tr
                    key={route.from}
                    style={{
                      backgroundColor: isBest
                        ? "color-mix(in srgb, #16a34a 18%, transparent)"
                        : undefined,
                    }}
                  >
                    <td>[{route.path.join(" ")}]</td>
                    <td>
                      {route.rel} ({route.from})
                    </td>
                    <td>{route.localPref}</td>
                    <td>{route.path.length - 1}</td>
                    <td className="text-xs">
                      {isBest
                        ? "Selected"
                        : bestRoute
                          ? `Not selected: ${whyBetter(bestRoute, route)}`
                          : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="text-sm">
            {view === destination
              ? `${view} originates this network and has no learned route.`
              : `${view} has no valid learned route.`}
          </p>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <FormulaCard
          title="Simplified route-selection order"
          formula={
            <>
              Best route = max(local preference), then min(AS_PATH length), then
              neighbour tie-break
            </>
          }
          symbols={[
            { symbol: "Local preference", meaning: "policy value; higher is preferred" },
            { symbol: "AS_PATH length", meaning: "number of AS hops; shorter breaks a local-pref tie" },
            { symbol: "Neighbour tie-break", meaning: "deterministic final tie-break in this simulator" },
          ]}
        />
        <LearningSummary
          done={stepper.done}
          title="What this run demonstrates"
          ok
          status={`The route advertisements for ${destination} have been processed.`}
          points={summaryPoints}
        />
      </div>
    </div>
  );
}
