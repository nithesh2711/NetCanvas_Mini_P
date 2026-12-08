"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { DEVICE_META, isEnd } from "@/lib/simulator/devices";
import { runSimulation } from "@/lib/packet-simulator/engine";
import { buildExample } from "@/lib/packet-simulator/example";
import { GUIDE_STEPS } from "@/lib/packet-simulator/guide";
import { nextEventTime, snapshotAt } from "@/lib/packet-simulator/snapshot";
import {
  FIELD_KEYS,
  FIELD_SPECS,
  validateNumber,
  type FieldKey,
} from "@/lib/packet-simulator/validation";
import type {
  DeviceType,
  PsDevice,
  PsLink,
  RunStatus,
  Selection,
  SimConfig,
  SimResult,
  Speed,
  Tool,
  ViewCmd,
} from "@/lib/packet-simulator/types";
import GuideCard from "./GuideCard";
import LeftControls from "./LeftControls";
import RightControls, { type FormState } from "./RightControls";
import { RightSidePanel } from "./SidePanels";
import Workspace from "./Workspace";
import { btn, btnPrimary, cx } from "./ui";

const START = -1e-9; // "before the first event"
const BASE_SECONDS = 10; // real seconds a whole run takes at Normal speed
const SPEED_MULT: Record<Speed, number> = { slow: 0.5, normal: 1, fast: 3 };
const NARROW_PX = 900;

const DEFAULT_FORM: FormState = {
  packetText: "100",
  bandwidthText: "500",
  senderText: "1000",
  queueText: "20",
  sizeText: "1500",
  delayText: "1",
  mode: "unicast",
  sourceId: "",
  destId: "",
  allowRelay: false,
  serverReplies: true,
  retransmit: false,
  maxRetries: 2,
};

type LeftPanel = "build" | null;
type RightPanel = "transmit" | "stats" | null;

/** Floating overlay drawer. It sits on top of the canvas, so opening it never resizes the canvas. */
function Drawer({
  side,
  title,
  wide,
  onClose,
  children,
}: {
  side: "left" | "right";
  title: string;
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <aside
      aria-label={title}
      className={cx(
        "absolute bottom-2 top-2 z-10 flex flex-col rounded-xl border border-[var(--nc-border)] bg-[var(--nc-surface)] shadow-xl",
        side === "left" ? "left-2" : "right-2",
        wide ? "w-[min(32rem,calc(100%-1rem))]" : "w-[min(24rem,calc(100%-1rem))]",
      )}
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--nc-border)] px-2.5 py-1">
        <h2 className="text-xs font-bold">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${title}`}
          className="nc-focus rounded px-1.5 text-sm text-[var(--nc-muted)] hover:text-[var(--nc-accent)]"
        >
          ✕
        </button>
      </div>
      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0 overflow-y-auto p-1.5">{children}</div>
      </div>
    </aside>
  );
}

export default function PacketSimulator() {
  /* ───────── network ───────── */
  const [devices, setDevices] = useState<PsDevice[]>([]);
  const [links, setLinks] = useState<PsLink[]>([]);
  const [selected, setSelected] = useState<Selection | null>(null);
  const [tool, setTool] = useState<Tool>({ kind: "select" });
  const [connectFrom, setConnectFrom] = useState<string | null>(null);
  const [activity, setActivity] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [cmd, setCmd] = useState<ViewCmd | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const idRef = useRef(0);
  const cmdRef = useRef(0);

  /* ───────── form ───────── */
  const [form, setFormState] = useState<FormState>(DEFAULT_FORM);
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  /* ───────── run / playback ───────── */
  const [run, setRun] = useState<SimResult | null>(null);
  const [cursor, setCursor] = useState(START);
  const [status, setStatus] = useState<RunStatus>("idle");
  const [speed] = useState<Speed>("normal");
  const [runError, setRunError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const startTimerRef = useRef<number | null>(null);

  /* ───────── overlay panels ───────── */
  const [leftPanel, setLeftPanel] = useState<LeftPanel>("build");
  const [rightPanel, setRightPanel] = useState<RightPanel>(null);

  /* ───────── guide ───────── */
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideFollow, setGuideFollow] = useState(true);
  const [guideManual, setGuideManual] = useState(0);

  /* ───────── helpers ───────── */
  const log = useCallback((msg: string) => {
    setActivity((a) => [msg, ...a].slice(0, 150));
  }, []);
  const newId = () => `n${++idRef.current}`;

  const clearStartTimer = useCallback(() => {
    if (startTimerRef.current !== null) {
      window.clearTimeout(startTimerRef.current);
      startTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearStartTimer(), [clearStartTimer]);

  const resetRun = useCallback(() => {
    clearStartTimer();
    setIsStarting(false);
    setRun(null);
    setStatus("idle");
    setCursor(START);
    setRunError(null);
  }, [clearStartTimer]);

  const issueCmd = (type: ViewCmd["type"]) => setCmd({ id: ++cmdRef.current, type });

  const setForm = (patch: Partial<FormState>) => {
    setFormState((f) => ({ ...f, ...patch }));
    const keys = (Object.keys(patch) as (keyof FormState)[]).filter((k): k is FieldKey =>
      (FIELD_KEYS as string[]).includes(k),
    );
    if (keys.length) setTouched((t) => ({ ...t, ...Object.fromEntries(keys.map((k) => [k, true])) }));
  };

  /* ───────── dedicated full-screen mode: no page scrolling behind the simulator ───────── */
  useEffect(() => {
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, []);

  // On small screens start with every drawer closed so the canvas is fully visible.
  useEffect(() => {
    if (window.innerWidth < NARROW_PX) setLeftPanel(null);
  }, []);

  const toggleLeft = (p: Exclude<LeftPanel, null>) => {
    if (leftPanel !== p && window.innerWidth < NARROW_PX) setRightPanel(null);
    setLeftPanel((cur) => (cur === p ? null : p));
  };
  const toggleRight = (p: Exclude<RightPanel, null>) => {
    if (rightPanel !== p && window.innerWidth < NARROW_PX) setLeftPanel(null);
    setRightPanel((cur) => (cur === p ? null : p));
  };

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    if (!confirmClear) return;
    const t = window.setTimeout(() => setConfirmClear(false), 3000);
    return () => window.clearTimeout(t);
  }, [confirmClear]);

  /* ───────── derived: source / destination ───────── */
  const endDevices = useMemo(() => devices.filter((d) => isEnd(d.type)), [devices]);
  const sourceId = endDevices.some((d) => d.id === form.sourceId) ? form.sourceId : (endDevices[0]?.id ?? "");
  const destId = (() => {
    if (form.mode === "multilink") return "";
    if (endDevices.some((d) => d.id === form.destId && d.id !== sourceId)) return form.destId;
    return endDevices.find((d) => d.id !== sourceId)?.id ?? "";
  })();

  /* ───────── derived: validation ───────── */
  const results = FIELD_KEYS.map((k) => [k, validateNumber(form[k], FIELD_SPECS[k])] as const);
  const allValid = results.every(([, r]) => r.ok);
  const errors = Object.fromEntries(
    results.map(([k, r]) => [k, !r.ok && (touched[k] || submitAttempted) ? r.message : null]),
  ) as Record<FieldKey, string | null>;
  const val = (k: FieldKey): number => {
    const r = results.find(([key]) => key === k)![1];
    return r.ok ? r.value : NaN;
  };
  const canRun =
    allValid && endDevices.length >= 2 && !!sourceId && (form.mode === "multilink" || !!destId);

  const globalBandwidth = (() => {
    const r = results.find(([k]) => k === "bandwidthText")![1];
    return r.ok ? r.value : null;
  })();

  /* ───────── snapshot ───────── */
  const snapshot = useMemo(() => (run ? snapshotAt(run, cursor) : null), [run, cursor]);

  /* ───────── playback loop ───────── */
  useEffect(() => {
    if (status !== "playing" || !run) return;
    const endT = run.endT;
    const rate = (endT / BASE_SECONDS) * SPEED_MULT[speed]; // simulated ms per real second
    let last: number | null = null;
    let raf = 0;
    const tick = (now: number) => {
      if (last === null) last = now;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      setCursor((c) => Math.min(endT, c + dt * rate));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [status, run, speed]);

  useEffect(() => {
    if (status === "playing" && run && cursor >= run.endT) setStatus("finished");
  }, [cursor, status, run]);

  /* ───────── network editing ───────── */
  const nextName = (type: DeviceType, list: PsDevice[]) => {
    const label = DEVICE_META[type].label;
    let max = 0;
    for (const d of list) {
      if (d.type !== type) continue;
      const m = d.name.match(/-(\d+)$/);
      if (m) max = Math.max(max, Number(m[1]));
    }
    return `${label}-${max + 1}`;
  };

  const addDevice = (type: DeviceType, x: number, y: number) => {
    const name = nextName(type, devices);
    const d: PsDevice = { id: newId(), type, name, x, y };
    setDevices((list) => [...list, d]);
    setSelected({ kind: "device", id: d.id });
    resetRun();
    log(`Added ${name}.`);
  };

  const moveDevice = useCallback((id: string, x: number, y: number) => {
    setDevices((list) => list.map((d) => (d.id === id ? { ...d, x, y } : d)));
  }, []);

  const onConnectClick = (id: string) => {
    if (!connectFrom) {
      setConnectFrom(id);
      setSelected({ kind: "device", id });
      return;
    }
    if (connectFrom === id) {
      setConnectFrom(null);
      return;
    }
    const exists = links.some(
      (l) => (l.a === connectFrom && l.b === id) || (l.a === id && l.b === connectFrom),
    );
    if (exists) {
      setNotice("Those two devices are already connected.");
      setConnectFrom(null);
      return;
    }
    const a = devices.find((d) => d.id === connectFrom);
    const b = devices.find((d) => d.id === id);
    const link: PsLink = { id: newId(), a: connectFrom, b: id };
    setLinks((l) => [...l, link]);
    setSelected({ kind: "link", id: link.id });
    setConnectFrom(null);
    resetRun();
    log(`Connected ${a?.name} ↔ ${b?.name}.`);
  };

  const deleteSelected = () => {
    if (!selected) return;
    if (selected.kind === "device") {
      const d = devices.find((x) => x.id === selected.id);
      setDevices((list) => list.filter((x) => x.id !== selected.id));
      setLinks((list) => list.filter((l) => l.a !== selected.id && l.b !== selected.id));
      if (connectFrom === selected.id) setConnectFrom(null);
      log(`Deleted ${d?.name ?? "device"} and its links.`);
    } else {
      const l = links.find((x) => x.id === selected.id);
      const nm = (id?: string) => devices.find((d) => d.id === id)?.name ?? "?";
      setLinks((list) => list.filter((x) => x.id !== selected.id));
      log(`Deleted link ${nm(l?.a)} ↔ ${nm(l?.b)}.`);
    }
    setSelected(null);
    resetRun();
  };

  const clearWorkspace = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setConfirmClear(false);
    setDevices([]);
    setLinks([]);
    setSelected(null);
    setConnectFrom(null);
    resetRun();
    log("Workspace cleared.");
  };

  const loadExample = () => {
    const ex = buildExample(newId);
    setDevices(ex.devices);
    setLinks(ex.links);
    setSelected(null);
    setConnectFrom(null);
    setTool({ kind: "select" });
    setFormState((f) => ({ ...f, sourceId: ex.sourceId, destId: ex.destinationId, mode: "unicast" }));
    resetRun();
    issueCmd("fit");
    log("Loaded example: PC-1 and Laptop-1 → Switch-1 → Router-1 → Server-1. The Router → Server link is 100 Mbps, so a queue forms at the router.");
  };

  const setLinkBandwidth = (id: string, v: number | undefined) => {
    setLinks((list) =>
      list.map((l) => {
        if (l.id !== id) return l;
        const next = { ...l };
        if (v === undefined) delete next.bandwidthMbps;
        else next.bandwidthMbps = v;
        return next;
      }),
    );
    resetRun();
    log(v === undefined ? "Link bandwidth reset to the global value." : `Link bandwidth set to ${v} Mbps.`);
  };

  const changeTool = (t: Tool) => {
    setTool(t);
    if (t.kind !== "connect") setConnectFrom(null);
  };

  /* ───────── simulation actions ───────── */
  const buildConfig = (): SimConfig | null => {
    if (!canRun) return null;
    return {
      mode: form.mode,
      sourceId,
      destinationId: form.mode === "unicast" ? destId : null,
      packetCount: val("packetText"),
      bandwidthMbps: val("bandwidthText"),
      senderRateMbps: val("senderText"),
      queueCapacity: val("queueText"),
      packetSizeBytes: val("sizeText"),
      linkDelayMs: val("delayText"),
      allowRelay: form.allowRelay,
      serverReplies: form.serverReplies,
      retransmit: form.retransmit,
      maxRetries: form.maxRetries,
    };
  };

  const build = (): SimResult | null => {
    setSubmitAttempted(true);
    const cfg = buildConfig();
    if (!cfg) {
      // Make sure the user can see why nothing happened.
      setRightPanel("transmit");
      return null;
    }
    const out = runSimulation(devices, links, cfg);
    if (!out.ok) {
      setRunError(out.error);
      setRightPanel("transmit");
      log(out.error);
      return null;
    }
    setRunError(null);
    const r = out.result;
    log(
      `Simulation ready: ${r.totalDataUnits.toLocaleString("en-US")} packet(s), ${cfg.bandwidthMbps} Mbps, queue ${cfg.queueCapacity}.`,
    );
    return r;
  };

  const beginWithStartup = (r: SimResult) => {
    if (!sourceId) return;
    clearStartTimer();
    setRun(r);
    setCursor(START);
    setStatus("idle");
    setIsStarting(true);
    startTimerRef.current = window.setTimeout(() => {
      startTimerRef.current = null;
      setIsStarting(false);
      setStatus("playing");
    }, 3000);
  };

  const onSend = () => {
    if (isStarting) return;
    const r = build();
    if (!r) return;
    beginWithStartup(r);
  };

  const onStart = () => {
    if (status === "playing" || isStarting) return;
    if (run && status === "paused") {
      setStatus("playing");
      return;
    }
    if (run && (status === "finished" || status === "stopped")) {
      beginWithStartup(run);
      return;
    }
    const r = build();
    if (!r) return;
    beginWithStartup(r);
  };

  const onPause = () => {
    if (status === "playing") setStatus("paused");
  };

  const onStep = () => {
    if (status === "playing" || isStarting || status === "stopped" || status === "finished") return;
    let r = run;
    let cur = cursor;
    if (!r) {
      r = build();
      if (!r) return;
      setRun(r);
      cur = START;
    }
    const next = nextEventTime(r.eventTimes, cur);
    if (next === undefined || next >= r.endT) {
      setCursor(r.endT);
      setStatus("finished");
    } else {
      setCursor(next);
      setStatus("paused");
    }
  };

  const onStop = () => {
    if (isStarting) {
      clearStartTimer();
      setIsStarting(false);
      setStatus("stopped");
      log("Simulation stopped.");
      return;
    }
    if (status === "playing" || status === "paused") {
      setStatus("stopped");
      log("Simulation stopped.");
    }
  };

  const onReset = () => {
    resetRun();
    log("Simulation reset.");
  };

  /* ───────── guide sync ───────── */
  const autoStep = useMemo(() => {
    if (!run || !snapshot) return 0;
    if (status === "finished" || cursor >= run.endT) return 7;
    const e = snapshot.lastEventIdx >= 0 ? run.events[snapshot.lastEventIdx] : null;
    if (!e) return 0;
    switch (e.kind) {
      case "emit":
        return snapshot.stats.sent <= 1 ? 0 : 1;
      case "retransmit":
        return 1;
      case "forward": {
        const t = devices.find((d) => d.id === e.deviceId)?.type;
        return t === "router" ? 3 : 2;
      }
      case "queued":
        return 4;
      case "drop":
        return 5;
      case "deliver":
      case "reply":
        return 6;
      default:
        return 0;
    }
  }, [run, snapshot, status, cursor, devices]);

  const guideIndex = Math.min(
    GUIDE_STEPS.length - 1,
    guideFollow && run ? autoStep : guideManual,
  );

  const playing = status === "playing";

  /* ───────── render ───────── */
  return (
    <div
      className="fixed inset-0 z-[1000] flex min-w-0 flex-col bg-[var(--nc-bg)] text-[var(--nc-text)]"
      role="region"
      aria-label="Packet Simulator workspace"
    >
      {/* Top bar: exit, title, theme */}
      <header className="relative flex shrink-0 items-center justify-between gap-2 border-b border-[var(--nc-border)] bg-[var(--nc-surface)] px-2 py-1">
        <Link
          href="/"
          className="nc-btn-outline nc-focus !rounded-lg !px-2.5 !py-1 !text-xs"
          aria-label="Exit Packet Simulator and return to NetCanvas"
        >
          ← Exit
        </Link>
        <h1 className="pointer-events-none absolute left-1/2 -translate-x-1/2 truncate text-sm font-bold">
          Packet Simulator
        </h1>
        <div className="scale-90">
          <ThemeToggle />
        </div>
      </header>

      {/* Toolbar: panel toggles, playback, zoom. Scrolls sideways on small screens. */}
      <div
        role="toolbar"
        aria-label="Simulator toolbar"
        className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-[var(--nc-border)] bg-[var(--nc-surface)] px-2 py-1"
      >
        <button type="button" className={btn} aria-pressed={leftPanel === "build"} onClick={() => toggleLeft("build")}>
          Devices &amp; workspace
        </button>
        <span className="mx-1 h-5 w-px shrink-0 bg-[var(--nc-border)]" aria-hidden="true" />
        <button type="button" className={btnPrimary} disabled={!canRun || isStarting} onClick={onSend}>
          Send Packet
        </button>
        <button type="button" className={btn} disabled={!canRun || playing || isStarting} onClick={onStart}>
          Start
        </button>
        <button type="button" className={btn} disabled={!playing} onClick={onPause}>
          Pause
        </button>
        <button
          type="button"
          className={btn}
          disabled={!canRun || playing || isStarting || status === "stopped" || status === "finished"}
          onClick={onStep}
        >
          Step
        </button>
        <button type="button" className={btn} disabled={!isStarting && status !== "playing" && status !== "paused"} onClick={onStop}>
          Stop
        </button>
        <button type="button" className={btn} disabled={!run} onClick={onReset}>
          Reset
        </button>
        <span className="mx-1 h-5 w-px shrink-0 bg-[var(--nc-border)]" aria-hidden="true" />
        <button type="button" className={btn} onClick={() => issueCmd("out")} aria-label="Zoom out" title="Zoom out">
          −
        </button>
        <button type="button" className={btn} onClick={() => issueCmd("in")} aria-label="Zoom in" title="Zoom in">
          +
        </button>
        <button type="button" className={btn} onClick={() => issueCmd("fit")}>
          Fit
        </button>
        <span className="mx-1 h-5 w-px shrink-0 bg-[var(--nc-border)]" aria-hidden="true" />
        <button type="button" className={btn} aria-pressed={guideOpen} onClick={() => setGuideOpen((o) => !o)}>
          How Packets Travel
        </button>
        <button type="button" className={btn} aria-pressed={rightPanel === "stats"} onClick={() => toggleRight("stats")}>
          Live status
        </button>
        <button type="button" className={btn} aria-pressed={rightPanel === "transmit"} onClick={() => toggleRight("transmit")}>
          Packet transmission
        </button>
      </div>

      {/* Canvas fills everything else. Panels float above it and never resize it. */}
      <main className="relative min-h-0 flex-1 overflow-hidden">
        <div className="absolute inset-0">
          <Workspace
            devices={devices}
            links={links}
            selected={selected}
            tool={tool}
            connectFrom={connectFrom}
            snapshot={snapshot}
            sourceId={sourceId}
            destId={destId}
            isStarting={isStarting}
            mode={form.mode}
            bandwidth={globalBandwidth}
            cmd={cmd}
            notice={notice}
            onSelect={setSelected}
            onMoveDevice={moveDevice}
            onPlace={addDevice}
            onConnectClick={onConnectClick}
            onCancelConnect={() => setConnectFrom(null)}
            onDeleteSelected={deleteSelected}
            onEscape={() => {
              changeTool({ kind: "select" });
              setConnectFrom(null);
            }}
          />
        </div>

        {leftPanel === "build" && (
          <Drawer side="left" title="Devices & workspace" onClose={() => setLeftPanel(null)}>
            <LeftControls
              tool={tool}
              setTool={changeTool}
              selected={selected}
              devices={devices}
              links={links}
              globalBandwidth={globalBandwidth}
              confirmClear={confirmClear}
              onDeleteSelected={deleteSelected}
              onZoom={issueCmd}
              onLoadExample={loadExample}
              onClear={clearWorkspace}
              onSetLinkBandwidth={setLinkBandwidth}
            />
          </Drawer>
        )}
        {rightPanel === "transmit" && (
          <Drawer side="right" title="Packet transmission" wide onClose={() => setRightPanel(null)}>
            <RightControls
              form={form}
              setForm={setForm}
              errors={errors}
              endDevices={endDevices}
              sourceId={sourceId}
              destId={destId}
              runError={runError}
            />
          </Drawer>
        )}
        {rightPanel === "stats" && (
          <Drawer side="right" title="Live status" onClose={() => setRightPanel(null)}>
            <RightSidePanel devices={devices} run={run} snapshot={snapshot} status={status} />
          </Drawer>
        )}

        {guideOpen && (
          <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-[min(25rem,100%)] -translate-x-1/2 [&>aside]:pointer-events-auto">
            <GuideCard
              index={guideIndex}
              onIndex={(i) => {
                setGuideFollow(false);
                setGuideManual(i);
              }}
              onClose={() => setGuideOpen(false)}
            />
          </div>
        )}
      </main>
    </div>
  );
}