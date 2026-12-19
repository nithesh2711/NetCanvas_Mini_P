"use client";

import { useState } from "react";
import { Graph, validate } from "../../lib/routing/graph";

export default function GraphEditor({
  graph,
  onChange,
}: {
  graph: Graph;
  onChange: (graph: Graph) => void;
}) {
  const [node, setNode] = useState("");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [cost, setCost] = useState("1");
  const [entryError, setEntryError] = useState("");
  const [editingKey, setEditingKey] = useState("");
  const errors = validate(graph);
  const linkKey = (from: string, to: string) =>
    [from, to].sort().join("|");

  const addNode = () => {
    const name = node.trim().toUpperCase();
    if (!name) {
      setEntryError("Enter a router name.");
      return;
    }
    if (graph.nodes.includes(name)) {
      setEntryError(`Router ${name} already exists.`);
      return;
    }
    onChange({ ...graph, nodes: [...graph.nodes, name] });
    setNode("");
    setEntryError("");
  };

  const removeNode = (name: string) => {
    onChange({
      nodes: graph.nodes.filter((item) => item !== name),
      edges: graph.edges.filter((edge) => edge.a !== name && edge.b !== name),
    });
    setA((value) => (value === name ? "" : value));
    setB((value) => (value === name ? "" : value));
    setEditingKey("");
    setEntryError("");
  };

  const addEdge = () => {
    const numericCost = Number(cost);
    if (!graph.nodes.includes(a) || !graph.nodes.includes(b)) {
      setEntryError("Choose both routers before adding a link.");
      return;
    }
    if (a === b) {
      setEntryError("A router cannot connect to itself.");
      return;
    }
    if (!Number.isFinite(numericCost) || numericCost <= 0) {
      setEntryError("Link cost must be a positive number.");
      return;
    }
    const remaining = graph.edges.filter((edge) => {
      const key = linkKey(edge.a, edge.b);
      return key !== linkKey(a, b) && key !== editingKey;
    });
    onChange({
      ...graph,
      edges: [...remaining, { a, b, cost: numericCost }],
    });
    setEditingKey("");
    setEntryError("");
  };

  const removeEdge = (index: number) => {
    const removed = graph.edges[index];
    if (!removed) return;
    onChange({
      ...graph,
      edges: graph.edges.filter((_, edgeIndex) => edgeIndex !== index),
    });
    if (linkKey(removed.a, removed.b) === editingKey) setEditingKey("");
  };

  const inputClass =
    "nc-surface nc-text rounded-lg border nc-border px-2 py-1.5 text-sm";

  return (
    <section className="nc-card space-y-3 p-4" aria-label="Network editor">
      <div className="flex flex-wrap gap-2">
        {graph.nodes.map((name) => (
          <span
            key={name}
            className="nc-accent-soft rounded-full px-3 py-1 text-sm font-semibold"
          >
            {name}{" "}
            <button
              type="button"
              onClick={() => removeNode(name)}
              aria-label={`Remove router ${name}`}
              className="nc-focus rounded"
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          className={inputClass}
          aria-label="Router name"
          placeholder="Router name"
          value={node}
          onChange={(event) => setNode(event.target.value)}
        />
        <button type="button" className="nc-btn-outline" onClick={addNode}>
          Add router
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <select
          className={inputClass}
          aria-label="Link from router"
          value={a}
          onChange={(event) => setA(event.target.value)}
        >
          <option value="">From</option>
          {graph.nodes.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <select
          className={inputClass}
          aria-label="Link to router"
          value={b}
          onChange={(event) => setB(event.target.value)}
        >
          <option value="">To</option>
          {graph.nodes.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <input
          className={`${inputClass} w-24`}
          type="number"
          aria-label="Link cost"
          min="0.01"
          step="any"
          value={cost}
          onChange={(event) => setCost(event.target.value)}
        />
        <button type="button" className="nc-btn-outline" onClick={addEdge}>
          {editingKey ? "Save link" : "Add link"}
        </button>
      </div>
      <ul className="flex flex-wrap gap-2 text-sm">
        {graph.edges.map((edge, index) => (
          <li
            key={`${edge.a}-${edge.b}`}
            className="nc-surface-2 rounded-lg px-2 py-1"
          >
            <button
              type="button"
              className="nc-focus rounded hover:underline"
              title="Load this link into the editor"
              onClick={() => {
                setA(edge.a);
                setB(edge.b);
                setCost(String(edge.cost));
                setEditingKey(linkKey(edge.a, edge.b));
                setEntryError("");
              }}
            >
              {edge.a}–{edge.b} ({edge.cost})
            </button>{" "}
            <button
              type="button"
              onClick={() => removeEdge(index)}
              aria-label={`Remove link ${edge.a} to ${edge.b}`}
              className="nc-focus rounded"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      {graph.edges.length > 0 && (
        <p className="nc-muted text-xs">
          Select a link to edit its endpoints or cost.
        </p>
      )}
      {(entryError || errors.length > 0) && (
        <ul className="list-disc space-y-1 pl-5 text-sm text-red-600" role="alert">
          {entryError && <li>{entryError}</li>}
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
