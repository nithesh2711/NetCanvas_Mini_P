"use client";

import { useEffect, useId, useState } from "react";
import { STATE_COLORS } from "../../lib/routing/colors";

export type GEdge = { a: string; b: string; label?: string };
type Pair = [string, string];
export type PacketInfo = {
  id: string | number;
  from: string;
  to: string;
  label?: string;
  seconds?: number;
};

type Props = {
  nodes: string[];
  edges: GEdge[];
  highlightEdges?: Pair[];
  rejectedEdges?: Pair[];
  examiningEdges?: Pair[];
  failedEdges?: Pair[];
  arrow?: { from: string; to: string };
  packet?: PacketInfo;
  activeNodes?: string[];
  currentNodes?: string[];
  examiningNodes?: string[];
  visited?: string[];
  finalNodes?: string[];
  rejectedNodes?: string[];
  selectedNode?: string;
  onNodeClick?: (node: string) => void;
  nodeLabel?: (node: string) => string | undefined;
  nodeShape?: "circle" | "as";
  height?: number;
  ariaLabel?: string;
};

const same = (pair: [string, string], a: string, b: string) =>
  (pair[0] === a && pair[1] === b) || (pair[0] === b && pair[1] === a);

function Packet({
  x1,
  y1,
  x2,
  y2,
  label,
  seconds,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label?: string;
  seconds: number;
}) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const animate = (now: number) => {
      const next = Math.min((now - start) / (seconds * 1000), 1);
      setProgress(next);
      if (next < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [seconds]);

  const x = x1 + (x2 - x1) * progress;
  const y = y1 + (y2 - y1) * progress;

  return (
    <g pointerEvents="none">
      <circle
        cx={x}
        cy={y}
        r={7}
        fill={STATE_COLORS.current}
        stroke="#fff"
        strokeWidth="2"
      />
      {label && (
        <text
          x={x}
          y={y - 12}
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill={STATE_COLORS.current}
          stroke="var(--nc-surface)"
          strokeWidth="4"
          paintOrder="stroke"
        >
          {label}
        </text>
      )}
    </g>
  );
}

export default function Topology({
  nodes,
  edges,
  highlightEdges = [],
  rejectedEdges = [],
  examiningEdges = [],
  failedEdges = [],
  arrow,
  packet,
  activeNodes = [],
  currentNodes = [],
  examiningNodes = [],
  visited = [],
  finalNodes = [],
  rejectedNodes = [],
  selectedNode,
  onNodeClick,
  nodeLabel,
  nodeShape = "circle",
  height = 340,
  ariaLabel,
}: Props) {
  const rawId = useId();
  const markerId = `routing-arrow-${rawId.replace(/:/g, "")}`;
  const width = 520;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.max(Math.min(width, height) / 2 - 45, 0);
  const positions: Record<string, { x: number; y: number }> = {};
  nodes.forEach((node, index) => {
    const angle = (2 * Math.PI * index) / nodes.length - Math.PI / 2;
    positions[node] = {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    };
  });

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="nc-card h-auto w-full"
      style={{ maxHeight: height }}
      role={onNodeClick ? "group" : "img"}
      aria-label={
        ariaLabel ??
        `Network topology with ${nodes.length} routers and ${edges.length} links`
      }
    >
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0 0 L10 5 L0 10 z" fill="var(--nc-accent)" />
        </marker>
      </defs>
      {edges.map((edge, index) => {
        const from = positions[edge.a];
        const to = positions[edge.b];
        if (!from || !to) return null;
        const failed = failedEdges.some((pair) => same(pair, edge.a, edge.b));
        const rejected = rejectedEdges.some((pair) => same(pair, edge.a, edge.b));
        const highlighted = highlightEdges.some((pair) => same(pair, edge.a, edge.b));
        const examining = examiningEdges.some((pair) => same(pair, edge.a, edge.b));
        const color =
          failed || rejected
            ? STATE_COLORS.rejected
            : highlighted
              ? STATE_COLORS.final
              : examining
                ? STATE_COLORS.examining
                : "var(--nc-muted)";
        const emphasized = failed || rejected || highlighted || examining;
        const midX = (from.x + to.x) / 2;
        const midY = (from.y + to.y) / 2;
        return (
          <g key={`${edge.a}-${edge.b}-${index}`}>
            <line
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={color}
              strokeWidth={emphasized ? 4 : 2}
              strokeDasharray={failed || rejected ? "6 4" : undefined}
              opacity={emphasized ? 1 : 0.7}
            />
            {failed && (
              <text
                x={midX}
                y={midY + 18}
                textAnchor="middle"
                fontSize="14"
                fontWeight="800"
                fill={STATE_COLORS.rejected}
                stroke="var(--nc-surface)"
                strokeWidth="3"
                paintOrder="stroke"
              >
                failed
              </text>
            )}
            {edge.label && (
              <text
                x={midX}
                y={midY - 6}
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill="var(--nc-text)"
                stroke="var(--nc-surface)"
                strokeWidth="4"
                paintOrder="stroke"
              >
                {edge.label}
              </text>
            )}
          </g>
        );
      })}
      {arrow && positions[arrow.from] && positions[arrow.to] && (
        <line
          x1={positions[arrow.from].x}
          y1={positions[arrow.from].y}
          x2={positions[arrow.to].x}
          y2={positions[arrow.to].y}
          stroke="var(--nc-accent)"
          strokeWidth="4"
          markerEnd={`url(#${markerId})`}
          strokeDasharray="8 6"
        >
          <animate
            attributeName="stroke-dashoffset"
            from="28"
            to="0"
            dur="0.8s"
            repeatCount="indefinite"
          />
        </line>
      )}
      {nodes.map((node) => {
        const position = positions[node];
        const rejected = rejectedNodes.includes(node);
        const active = currentNodes.includes(node) || activeNodes.includes(node);
        const examining = examiningNodes.includes(node);
        const hasVisited = finalNodes.includes(node) || visited.includes(node);
        const label = nodeLabel?.(node);
        const selected = selectedNode === node;
        const style = rejected
          ? { fill: STATE_COLORS.rejected, stroke: STATE_COLORS.rejected, text: "#fff" }
          : active
            ? { fill: STATE_COLORS.current, stroke: STATE_COLORS.current, text: "#fff" }
            : examining
              ? { fill: STATE_COLORS.examining, stroke: STATE_COLORS.examining, text: "#1f2937" }
              : hasVisited
                ? { fill: STATE_COLORS.final, stroke: STATE_COLORS.final, text: "#fff" }
                : { fill: "var(--nc-surface-2)", stroke: "var(--nc-muted)", text: "var(--nc-text)" };
        return (
          <g
            key={node}
            role={onNodeClick ? "button" : undefined}
            tabIndex={onNodeClick ? 0 : undefined}
            aria-label={onNodeClick ? `Inspect ${node}` : undefined}
            style={{ cursor: onNodeClick ? "pointer" : "default" }}
            onClick={onNodeClick ? () => onNodeClick(node) : undefined}
            onKeyDown={
              onNodeClick
                ? (event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onNodeClick(node);
                    }
                  }
                : undefined
            }
          >
            {selected &&
              (nodeShape === "as" ? (
                <rect
                  x={position.x - 38}
                  y={position.y - 24}
                  width={76}
                  height={48}
                  rx={24}
                  fill="none"
                  stroke="var(--nc-accent)"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              ) : (
                <circle
                  cx={position.x}
                  cy={position.y}
                  r={28}
                  fill="none"
                  stroke="var(--nc-accent)"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              ))}
            {nodeShape === "as" ? (
              <rect
                x={position.x - 33}
                y={position.y - 19}
                width={66}
                height={38}
                rx={19}
                fill={style.fill}
                stroke={style.stroke}
                strokeWidth="2.5"
              />
            ) : (
              <circle
                cx={position.x}
                cy={position.y}
                r={22}
                fill={style.fill}
                stroke={style.stroke}
                strokeWidth="2.5"
              />
            )}
            <text
              x={position.x}
              y={position.y + 4}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill={style.text}
              pointerEvents="none"
            >
              {node}
            </text>
            {label && (
              <text
                x={position.x}
                y={position.y + (nodeShape === "as" ? 36 : 38)}
                textAnchor="middle"
                fontSize="11"
                fill="var(--nc-muted)"
                stroke="var(--nc-surface)"
                strokeWidth="3"
                paintOrder="stroke"
                pointerEvents="none"
              >
                {label}
              </text>
            )}
          </g>
        );
      })}
      {packet && positions[packet.from] && positions[packet.to] && (
        <Packet
          key={`${packet.id}-${packet.from}-${packet.to}`}
          x1={positions[packet.from].x}
          y1={positions[packet.from].y}
          x2={positions[packet.to].x}
          y2={positions[packet.to].y}
          label={packet.label}
          seconds={Math.max(packet.seconds ?? 0.8, 0.01)}
        />
      )}
    </svg>
  );
}
