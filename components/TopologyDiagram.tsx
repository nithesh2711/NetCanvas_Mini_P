"use client";

// components/TopologyDiagram.tsx
// Renders one topology as SVG. Hovering or focusing a node enlarges it and
// highlights every edge attached to it. Colours come from CSS (topology.css).

import { useMemo, useState } from "react";
import { DIAGRAM_HEIGHT, DIAGRAM_WIDTH, type DiagramNode, type Topology } from "@/lib/topologies";

interface Props {
  topology: Topology;
}

export default function TopologyDiagram({ topology }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const nodeById = useMemo(() => {
    const map = new Map<string, DiagramNode>();
    topology.nodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [topology]);

  const degree = useMemo(() => {
    const map = new Map<string, number>();
    topology.edges.forEach((e) => {
      map.set(e.from, (map.get(e.from) ?? 0) + 1);
      map.set(e.to, (map.get(e.to) ?? 0) + 1);
    });
    return map;
  }, [topology]);

  const isHot = (from: string, to: string) => activeId !== null && (from === activeId || to === activeId);

  // Draw highlighted edges last so they sit on top of the others.
  const orderedEdges = [...topology.edges].sort(
    (a, b) => Number(isHot(a.from, a.to)) - Number(isHot(b.from, b.to)),
  );

  return (
    <svg
      className="tp-svg"
      viewBox={`0 0 ${DIAGRAM_WIDTH} ${DIAGRAM_HEIGHT}`}
      preserveAspectRatio="xMidYMid meet"
      role="group"
      aria-label={`${topology.name} topology diagram`}
    >
      <g>
        {orderedEdges.map((e) => {
          const a = nodeById.get(e.from);
          const b = nodeById.get(e.to);
          if (!a || !b) return null;
          return (
            <line
              key={e.id}
              className={`tp-edge${isHot(e.from, e.to) ? " is-hot" : ""}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
            />
          );
        })}
      </g>

      <g>
        {topology.nodes.map((n) => {
          if (n.kind === "junction") {
            return <circle key={n.id} className="tp-junction" cx={n.x} cy={n.y} r={5} />;
          }
          const links = degree.get(n.id) ?? 0;
          const active = activeId === n.id;
          return (
            <g
              key={n.id}
              transform={`translate(${n.x} ${n.y})`}
              className={`tp-node${active ? " is-active" : ""}`}
              tabIndex={0}
              role="img"
              aria-label={`${n.label}, ${links} connection${links === 1 ? "" : "s"}`}
              onMouseEnter={() => setActiveId(n.id)}
              onMouseLeave={() => setActiveId(null)}
              onFocus={() => setActiveId(n.id)}
              onBlur={() => setActiveId(null)}
            >
              <title>{n.label}</title>
              <g className="tp-node-body">
                {n.kind === "pc" ? (
                  <circle className="tp-pc" r={20} />
                ) : (
                  <>
                    <rect className="tp-infra" x={-25} y={-20} width={50} height={40} rx={7} />
                    <path className="tp-infra-glyph" d="M-11 -6h22M-11 6h22" />
                  </>
                )}
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
