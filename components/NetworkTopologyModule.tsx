"use client";

// components/NetworkTopologyModule.tsx
// Page order: intro -> explorer (tabs + diagram + info) -> legend
//             -> quick comparison (selected topology only) -> Practice quizzes CTA.

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import TopologyDiagram from "@/components/TopologyDiagram";
import {
  DEFAULT_TOPOLOGY_ID,
  getTopology,
  topologies,
  type TopologyId,
} from "@/lib/topologies";
import { INTERACTIVE_PATH } from "@/lib/simulator/routes";
import "./topology.css";

interface Props {
  /** Optional: which topology is selected on first render. */
  initialTopology?: TopologyId;
}

export default function NetworkTopologyModule({ initialTopology = DEFAULT_TOPOLOGY_ID }: Props) {
  const [selectedId, setSelectedId] = useState<TopologyId>(initialTopology);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const topology = getTopology(selectedId);
  const hasJunctions = topology.nodes.some((n) => n.kind === "junction");

  // Arrow keys move between tabs (WAI-ARIA tabs pattern).
  const onTabKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const index = topologies.findIndex((t) => t.id === selectedId);
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % topologies.length;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index - 1 + topologies.length) % topologies.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = topologies.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const target = topologies[next].id;
    setSelectedId(target);
    tabRefs.current[target]?.focus();
  };

  return (
    <div className="tp-root">
      {/* 1. Introduction */}
      <header className="tp-intro">
        <Link href="/" className="nc-muted text-sm hover:underline mb-3 inline-block">
          ← Back to Home
        </Link>
        <div className="tp-heading-row">
          <h1>Network topologies</h1>
          <Link href={INTERACTIVE_PATH} className="nc-btn tp-interactive-btn">
            Interactive Model
          </Link>
        </div>
        <p>
          A network topology is the layout of a network: which devices exist and how they are
          connected. It can describe the physical cabling or the logical path data follows.
        </p>
        <p>
          The topology you choose affects cost, speed, how easily the network grows, and what
          happens when a cable or device fails. Pick a topology below to see how it is built.
        </p>
      </header>

      {/* 2. Topology explorer */}
      <section className="tp-explorer" aria-labelledby="tp-explorer-title">
        <h2 id="tp-explorer-title" className="tp-section-title">
          Topology explorer
        </h2>

        <div className="tp-tabs" role="tablist" aria-label="Network topologies" onKeyDown={onTabKeyDown}>
          {topologies.map((t) => {
            const selected = t.id === selectedId;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[t.id] = el;
                }}
                type="button"
                role="tab"
                id={`tp-tab-${t.id}`}
                aria-selected={selected}
                aria-controls="tp-panel"
                tabIndex={selected ? 0 : -1}
                className={`tp-tab${selected ? " is-selected" : ""}`}
                onClick={() => setSelectedId(t.id)}
              >
                {t.name}
              </button>
            );
          })}
        </div>

        <div
          id="tp-panel"
          role="tabpanel"
          aria-labelledby={`tp-tab-${topology.id}`}
          className="tp-panel"
        >
          <div className="tp-diagram-card">
            {/* key resets hover state when the topology changes */}
            <TopologyDiagram key={topology.id} topology={topology} />
          </div>

          <article className="tp-info" aria-live="polite">
            <h3 className="tp-info-title">{topology.name} topology</h3>
            <p className="tp-tagline">{topology.tagline}</p>
            <p className="tp-description">{topology.description}</p>

            <h4 className="tp-list-title">Advantages</h4>
            <ul className="tp-list">
              {topology.advantages.map((item) => (
                <li key={item}>
                  <span className="tp-sign tp-sign-plus" aria-hidden="true">
                    +
                  </span>
                  <span className="tp-visually-hidden">Advantage: </span>
                  {item}
                </li>
              ))}
            </ul>

            <h4 className="tp-list-title">Disadvantages</h4>
            <ul className="tp-list">
              {topology.disadvantages.map((item) => (
                <li key={item}>
                  <span className="tp-sign tp-sign-minus" aria-hidden="true">
                    −
                  </span>
                  <span className="tp-visually-hidden">Disadvantage: </span>
                  {item}
                </li>
              ))}
            </ul>

            <h4 className="tp-list-title">Use cases</h4>
            <ul className="tp-chips">
              {topology.useCases.map((u) => (
                <li key={u} className="tp-chip">
                  {u}
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {/* 3. Legend */}
      <section className="tp-legend" aria-labelledby="tp-legend-title">
        <h2 id="tp-legend-title" className="tp-section-title">
          Diagram legend
        </h2>
        <ul className="tp-legend-list">
          <li>
            <svg width="30" height="26" viewBox="-15 -13 30 26" aria-hidden="true">
              <rect className="tp-infra" x={-13} y={-10} width={26} height={20} rx={4} />
              <path className="tp-infra-glyph" d="M-6 -3h12M-6 3h12" />
            </svg>
            Switches and routers
          </li>
          <li>
            <svg width="30" height="26" viewBox="-15 -13 30 26" aria-hidden="true">
              <circle className="tp-pc" r={10} />
            </svg>
            End devices, such as PCs
          </li>
          <li>
            <svg width="40" height="26" viewBox="0 -13 40 26" aria-hidden="true">
              <line className="tp-edge" x1={2} y1={0} x2={38} y2={0} />
            </svg>
            Network connections (cables or links)
          </li>
          {hasJunctions && (
            <li>
              <svg width="30" height="26" viewBox="-15 -13 30 26" aria-hidden="true">
                <circle className="tp-junction" r={5} />
              </svg>
              Tap points on the shared bus cable
            </li>
          )}
        </ul>
        <p className="tp-hint">Hover over or tab to a device to highlight its connections.</p>
      </section>

      {/* 4. Quick comparison, selected topology only */}
      <section className="tp-compare" aria-labelledby="tp-compare-title">
        <h2 id="tp-compare-title" className="tp-section-title">
          Quick comparison: <span className="tp-compare-name">{topology.name}</span>
        </h2>
        <div className="tp-table-wrap">
          <table className="tp-table">
            <caption className="tp-visually-hidden">
              Cost, fault tolerance, scalability and best use for the {topology.name} topology
            </caption>
            <tbody aria-live="polite">
              <tr>
                <th scope="row">Cost</th>
                <td>
                  <span className="tp-badge">{topology.comparison.cost}</span>
                </td>
              </tr>
              <tr>
                <th scope="row">Fault tolerance</th>
                <td>
                  <span className="tp-badge">{topology.comparison.faultTolerance}</span>
                </td>
              </tr>
              <tr>
                <th scope="row">Scalability</th>
                <td>
                  <span className="tp-badge">{topology.comparison.scalability}</span>
                </td>
              </tr>
              <tr>
                <th scope="row">Best for</th>
                <td>{topology.comparison.bestFor}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Call to action: reuses the existing quiz route */}
      <div className="tp-cta">
        <Link href="/practice-quizzes" className="tp-cta-button">
          Practice quizzes →
        </Link>
      </div>
    </div>
  );
}
