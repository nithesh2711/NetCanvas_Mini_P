"use client";

import { useState, type KeyboardEvent } from "react";
import OsiDashboard from "./components/OsiDashboard";
import EncapsulationVisualization from "./components/EncapsulationVisualization";
import OsiWorkspace from "./components/OsiWorkspace";
import "./styles/osi-module.css";

const TABS = [
  { id: "dashboard", label: "OSI Layers" },
  { id: "encapsulation", label: "Encapsulation" },
  { id: "workspace", label: "Interactive Workspace" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function OsiModule({ initialTab = "dashboard", className = "" }: {
  initialTab?: TabId;
  className?: string;
}) {
  const [tab, setTab] = useState<TabId>(initialTab);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = TABS.findIndex((item) => item.id === tab);
    if (event.key === "ArrowRight") setTab(TABS[(index + 1) % TABS.length].id);
    if (event.key === "ArrowLeft") setTab(TABS[(index - 1 + TABS.length) % TABS.length].id);
  };

  return (
    <div className={`nc-osi ${className}`.trim()}>
      <header className="nc-osi-header">
        <p className="nc-osi-eyebrow">NetCanvas · Networking Lab</p>
        <h1>OSI Model</h1>
        <p className="nc-osi-muted">Learn the seven layers, then watch data being encapsulated, transmitted and decapsulated.</p>
      </header>
      <div className="nc-osi-tabs" role="tablist" aria-label="OSI module sections" onKeyDown={handleKeyDown}>
        {TABS.map((item) => (
          <button key={item.id} type="button" role="tab" id={`nc-osi-tab-${item.id}`}
            aria-selected={tab === item.id} aria-controls={`nc-osi-panel-${item.id}`}
            tabIndex={tab === item.id ? 0 : -1}
            className={`nc-osi-tab${tab === item.id ? " is-active" : ""}`}
            onClick={() => setTab(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`nc-osi-panel-${tab}`} aria-labelledby={`nc-osi-tab-${tab}`}>
        {tab === "dashboard" && <OsiDashboard onNavigate={setTab} />}
        {tab === "encapsulation" && <EncapsulationVisualization />}
        {tab === "workspace" && <OsiWorkspace />}
      </div>
    </div>
  );
}
