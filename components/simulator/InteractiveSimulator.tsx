"use client";

// components/simulator/InteractiveSimulator.tsx
// Page-level component for the Interactive Network Simulator.
import Link from "next/link";
import { useMemo, useReducer, useState } from "react";
import { DetailsPanel, DevicePalette, DeviceSummary, EventLog, SelectionLegend, SimulationControls } from "@/components/simulator/Panels";
import { GuidePanel, TopologyStatusBar } from "@/components/simulator/GuidePanel";
import Workspace from "@/components/simulator/Workspace";
import { useSimulation } from "@/components/simulator/useSimulation";
import { DEVICE_META } from "@/lib/simulator/devices";
import { buildNet, linkError, makeId } from "@/lib/simulator/graph";
import { getGuide, type GuideId } from "@/lib/simulator/guides";
import { emptyWs, exampleNetwork, wsReducer, type WsAction } from "@/lib/simulator/reducer";
import { TOPOLOGY_PATH } from "@/lib/simulator/routes";
import { classifyTopology } from "@/lib/simulator/topology";
import type { DeviceType, Selection, Tool } from "@/lib/simulator/types";
import "./simulator.css";

const ZOOM_MIN = 1;
const ZOOM_MAX = 2.5;

export default function InteractiveSimulator() {
  const [ws, dispatch] = useReducer(wsReducer, emptyWs);
  const { devices, links } = ws;

  const [selection, setSelection] = useState<Selection>(null);
  const [tool, setTool] = useState<Tool>("select");
  const [armed, setArmed] = useState<DeviceType | null>(null);
  const [connectFrom, setConnectFrom] = useState<string | null>(null);
  const [highlightType, setHighlightType] = useState<DeviceType | null>(null);
  const [zoom, setZoom] = useState(1);
  const [notice, setNotice] = useState("");
  const [showInfo, setShowInfo] = useState(true);
  const [showLog, setShowLog] = useState(true);
  const [showTrail, setShowTrail] = useState(true);

  // guide: which topology, which step the user navigated to (null = follow progress), hint
  const [guideId, setGuideId] = useState<GuideId | null>(null);
  const [manualStep, setManualStep] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);

  const sim = useSimulation(devices, links);

  // ---- derived: one graph, shared by classification, guide and summary ----
  const net = useMemo(() => buildNet(devices, links), [devices, links]);
  const structureKey = devices.map((d) => `${d.id}:${d.type}:${d.name}`).join("|") + "#" + links.map((l) => `${l.a}-${l.b}`).join("|");
  // positions are deliberately excluded, so moving a device never re-classifies
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const topo = useMemo(() => classifyTopology(devices, links), [structureKey]);

  const guide = guideId ? getGuide(guideId) : null;
  const statuses = guide ? guide.steps.map((s) => s.check(net, topo)) : [];
  const firstOpen = statuses.findIndex((s) => !s.done);
  const activeStep = guide ? manualStep ?? (firstOpen === -1 ? guide.steps.length - 1 : firstOpen) : 0;
  const hl = guide ? guide.steps[activeStep].highlight : undefined;

  const selDevice = selection?.kind === "device" ? devices.find((d) => d.id === selection.id) : undefined;
  const selLink = selection?.kind === "link" ? links.find((l) => l.id === selection.id) : undefined;
  const legendLink = selLink
    ? { a: devices.find((d) => d.id === selLink.a)!, b: devices.find((d) => d.id === selLink.b)! }
    : undefined;

  // ---- every structural change goes through here ----
  const mutate = (action: WsAction) => {
    dispatch(action);
    setManualStep(null); // the guide resumes following the user's progress
    sim.networkChanged();
  };

  const say = (text: string) => setNotice(text);

  const place = (type: DeviceType, x: number, y: number) => {
    const id = makeId("dev");
    mutate({ type: "add", id, deviceType: type, x, y });
    setSelection({ kind: "device", id });
    say(`${DEVICE_META[type].label} placed. Click the workspace again to add another, or click the palette item again (or press Esc on the workspace) to stop placing.`);
  };

  const deleteDevice = (id: string) => {
    mutate({ type: "delete-device", id });
    setSelection(null);
    if (connectFrom === id) setConnectFrom(null);
  };
  const deleteLink = (id: string) => {
    mutate({ type: "delete-link", id });
    setSelection(null);
  };

  const activateDevice = (id: string) => {
    if (tool !== "connect") {
      setSelection({ kind: "device", id });
      return;
    }
    if (!connectFrom) {
      setConnectFrom(id);
      setSelection({ kind: "device", id });
      say(`Source: ${devices.find((d) => d.id === id)?.name}. Now choose the destination device.`);
      return;
    }
    if (connectFrom === id) {
      setConnectFrom(null);
      say("Connection cancelled.");
      return;
    }
    const err = linkError(devices, links, connectFrom, id);
    if (err) {
      say(err);
      return;
    }
    const linkId = makeId("link");
    mutate({ type: "add-link", id: linkId, a: connectFrom, b: id });
    setConnectFrom(null);
    setSelection({ kind: "link", id: linkId });
    say("Devices connected.");
  };

  const backgroundClick = () => {
    setSelection(null);
    setConnectFrom(null);
    setArmed(null);
  };

  const chooseTool = (t: Tool) => {
    setTool(t);
    setConnectFrom(null);
    if (t === "connect") {
      setArmed(null);
      say("Connect mode: click the first device, then the second.");
    } else say("Select mode: click devices to select them, drag to move.");
  };

  const arm = (t: DeviceType | null) => {
    setArmed(t);
    if (t) {
      setTool("select");
      setConnectFrom(null);
      say(`Placing ${DEVICE_META[t].label}: click the workspace (or focus it and press Enter).`);
    }
  };

  const deleteSelected = () => {
    if (selection?.kind === "device") deleteDevice(selection.id);
    else if (selection?.kind === "link") deleteLink(selection.id);
  };

  const clearWorkspace = () => {
    if (devices.length === 0) return;
    if (!window.confirm("Remove all devices and connections? This cannot be undone.")) return;
    mutate({ type: "clear" });
    sim.reset();
    setSelection(null);
    setConnectFrom(null);
    setHighlightType(null);
    say("Workspace cleared.");
  };

  const loadExample = () => {
    if (devices.length > 0 && !window.confirm("Replace the current network with the example?")) return;
    mutate({ type: "load", state: exampleNetwork() });
    sim.reset();
    setSelection(null);
    say("Example loaded: PC-1 → Switch-1 → Router-1 → Server-1.");
  };

  const hintedTypes = hl?.palette ?? [];

  return (
    <div className="sim-root">
      {/* header */}
      <header className="sim-header">
        <Link href={TOPOLOGY_PATH} className="nc-btn-outline">← Back to Network Topology</Link>
        <h1>Interactive Network Simulator</h1>
        <p className="sim-muted">
          Place devices, connect them with the Connect tool, then send a packet and watch it travel
          along your links. This is a simplified educational simulation.
        </p>
      </header>

      <main className="sim-layout">
        <section className="nc-card sim-card sim-palette-card">
          <h2>Devices</h2>
          <DevicePalette armed={armed} hinted={hintedTypes} onArm={arm} />
        </section>

        <div className="sim-layout-row sim-layout-row-2">
          <div className="sim-layout-row-2-left">
            <div className="sim-tools" role="toolbar" aria-label="Workspace tools">
              <button type="button" className="nc-btn-outline" aria-pressed={tool === "select"} onClick={() => chooseTool("select")}>Select</button>
              <button type="button" className={`nc-btn-outline${hl?.connect ? " is-hinted" : ""}`} aria-pressed={tool === "connect"} onClick={() => chooseTool("connect")}>Connect</button>
              <button type="button" className="nc-btn-outline" onClick={deleteSelected} disabled={!selection}>Delete selected</button>
              <button type="button" className="nc-btn-outline" onClick={() => setZoom((z) => Math.max(ZOOM_MIN, +(z - 0.25).toFixed(2)))} disabled={zoom <= ZOOM_MIN} aria-label="Zoom out">−</button>
              <button type="button" className="nc-btn-outline" onClick={() => setZoom((z) => Math.min(ZOOM_MAX, +(z + 0.25).toFixed(2)))} disabled={zoom >= ZOOM_MAX} aria-label="Zoom in">+</button>
              <button type="button" className="nc-btn-outline" onClick={() => setZoom(1)} disabled={zoom === 1} title="Show the whole workspace">Fit</button>
              <button type="button" className="nc-btn-outline" onClick={loadExample}>Load example</button>
              <button type="button" className="nc-btn-outline" onClick={clearWorkspace} disabled={devices.length === 0}>Clear Workspace</button>
            </div>
            <p className="sim-notice" aria-live="polite">{notice || "Pick a device from the palette to begin."}</p>
          </div>

          {showInfo && (
            <details className="nc-card sim-card sim-collapse" open>
              <summary><h2>Selected item</h2></summary>
              <DetailsPanel
                devices={devices}
                links={links}
                selection={selection}
                degree={net.deg}
                onRename={(id, name) => { dispatch({ type: "rename", id, name }); say(`Renamed to ${name.trim()}.`); }}
                onDeleteDevice={deleteDevice}
                onDeleteLink={deleteLink}
              />
            </details>
          )}
        </div>

        <Workspace
          devices={devices}
          links={links}
          selection={selection}
          tool={tool}
          armedType={armed}
          connectFrom={connectFrom}
          highlightType={highlightType}
          zoom={zoom}
          packets={sim.packets}
          activeLinkIds={sim.activeLinkIds}
          trailLinkIds={sim.trailIds}
          showTrail={showTrail}
          currentId={sim.currentId}
          onPlace={place}
          onMove={(id, x, y) => dispatch({ type: "move", id, x, y })}
          onActivateDevice={activateDevice}
          onSelectLink={(id) => setSelection({ kind: "link", id })}
          onBackgroundClick={backgroundClick}
          onDeleteDevice={deleteDevice}
          legend={<SelectionLegend device={selDevice} link={legendLink} />}
          footer={<TopologyStatusBar result={topo} />}
        />

        <div className="sim-controls-row">
          <SimulationControls
            status={sim.status}
            hasPacket={sim.hasPacket}
            ends={net.ends}
            srcId={sim.srcId}
            dstId={sim.dstId}
            speed={sim.speed}
            reply={sim.reply}
            transmissionMode={sim.transmissionMode}
            relayEndDevices={sim.relayEndDevices}
            showInfo={showInfo}
            showLog={showLog}
            showTrail={showTrail}
            onSrc={sim.setSrc}
            onDst={sim.setDst}
            onSend={sim.send}
            onStart={sim.start}
            onPause={sim.pause}
            onResume={sim.resume}
            onStep={sim.step}
            onStop={() => sim.stop()}
            onReset={sim.reset}
            onSpeed={sim.setSpeed}
            onReply={sim.toggleReply}
            onTransmissionMode={sim.setTransmissionMode}
            onRelayEndDevices={sim.setRelayEndDevices}
            onToggleInfo={() => setShowInfo((v) => !v)}
            onToggleLog={() => setShowLog((v) => !v)}
            onToggleTrail={() => setShowTrail((v) => !v)}
            canReset={sim.events.length > 0 || sim.stats.delivered + sim.stats.failed > 0 || sim.status !== "ready" || sim.hasPacket}
          />
        </div>

        <div className="sim-layout-row sim-layout-row-5">
          <details className="nc-card sim-card sim-collapse sim-guide-card" open>
            <summary><h2>Guided Topology</h2></summary>
            <GuidePanel
              guide={guide}
              statuses={statuses}
              activeIndex={activeStep}
              showHint={showHint}
              onChoose={(id) => { setGuideId(id); setManualStep(null); setShowHint(false); }}
              onGo={(i) => { if (guide) setManualStep(Math.max(0, Math.min(guide.steps.length - 1, i))); setShowHint(false); }}
              onToggleHint={() => setShowHint((v) => !v)}
              onExit={() => { setGuideId(null); setManualStep(null); setShowHint(false); }}
            />
          </details>
          <DeviceSummary
            devices={devices}
            highlight={highlightType}
            onToggle={(t) => setHighlightType((cur) => (cur === t ? null : t))}
          />
        </div>

        <div className="sim-layout-row sim-layout-row-6">
          <details className="nc-card sim-card sim-collapse" open>
            <summary>
              <div style={{ display: "flex", alignItems: "center", width: "100%", justifyContent: "space-between" }}>
                <h2>Packet status</h2>
                <button type="button" className="nc-btn-outline sim-clear-btn" onClick={(e) => { e.preventDefault(); sim.clearLog(); }}>Clear</button>
              </div>
            </summary>
            <dl className="sim-stats">
              <div><dt>Status</dt><dd className={`sim-status sim-status-${sim.status}`}>{sim.status[0].toUpperCase() + sim.status.slice(1)}</dd></div>
              <div><dt>Source</dt><dd>{net.byId.get(sim.srcId)?.name ?? "—"}</dd></div>
              <div><dt>Destination</dt><dd>{net.byId.get(sim.dstId)?.name ?? "—"}</dd></div>
              <div><dt>Current device</dt><dd>{(sim.currentId && net.byId.get(sim.currentId)?.name) || "—"}</dd></div>
              <div><dt>Current hop</dt><dd>{sim.hopLabel || "—"}</dd></div>
              <div><dt>Packet ID</dt><dd>{sim.packetId || "—"}</dd></div>
              <div><dt>Hop progress</dt><dd>{sim.hopsCompleted} / {sim.hopCount}</dd></div>
              <div><dt>Delivered</dt><dd>{sim.stats.delivered}</dd></div>
              <div><dt>Failed</dt><dd>{sim.stats.failed}</dd></div>
            </dl>
          </details>

          {showLog && (
            <details className="nc-card sim-card sim-collapse" open>
              <summary>
                <div style={{ display: "flex", alignItems: "center", width: "100%", justifyContent: "space-between" }}>
                  <h2>Event log</h2>
                  <button type="button" className="nc-btn-outline sim-clear-btn" onClick={(e) => { e.preventDefault(); sim.clearLog(); }}>Clear</button>
                </div>
              </summary>
              <EventLog events={sim.events} />
            </details>
          )}
        </div>
      </main>
    </div>
  );
}
