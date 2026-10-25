"use client";

// components/simulator/useSimulation.ts
// Packet-simulation state machine.
//
//  Status meanings (no ambiguity):
//   ready      nothing is moving; a prepared packet may be waiting at the source
//   running    the packet is animating along the planned path
//   paused     animation frozen mid-hop; Resume continues from the same spot
//   stopped    transmission cancelled; the packet is removed, log and counters are kept
//   completed  the packet finished its route
//  Reset = back to the initial state (log, counters, packet cleared). Layout is never touched.
//
// The loop uses one requestAnimationFrame at a time and is cancelled whenever the status
// leaves "running" and when the component unmounts, so Start can never create two loops.
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { planTransmission, type HopKind, type Plan, type TransmissionMode } from "@/lib/simulator/engine";
import type { SimDevice, SimLink } from "@/lib/simulator/types";

export type SimStatus = "ready" | "running" | "paused" | "stopped" | "completed";
export interface SimEvent {
  id: number;
  time: string;
  text: string;
  level: "info" | "ok" | "error";
}
export interface PacketVisual {
  id: string;
  x: number;
  y: number;
  angle: number;
  opacity: number;
  kind: HopKind;
}

export const SPEEDS = [
  { id: "slow", label: "Slow", value: 0.5 },
  { id: "normal", label: "Normal", value: 1 },
  { id: "fast", label: "Fast", value: 2 },
] as const;

const STAGE_MS = 1100; // one hop at normal speed

interface Core {
  status: SimStatus;
  plan: Plan | null;
  stage: number;
  t: number;
  logged: number; // last stage whose "start" lines were logged
  stepOnly: boolean; // finish the current hop, then pause
  speed: number;
  trail: Set<string>;
  currentId: string | null;
}

interface Snap {
  plan: Plan | null;
  stage: number;
  t: number;
  trail: string[];
  currentId: string | null;
}

export function useSimulation(devices: SimDevice[], links: SimLink[]) {
  const core = useRef<Core>({
    status: "ready", plan: null, stage: 0, t: 0, logged: -1,
    stepOnly: false, speed: 1, trail: new Set(), currentId: null,
  });
  const world = useRef({ devices, links });
  const eventId = useRef(0);
  const packetId = useRef(0);
  const [, tick] = useReducer((x: number) => x + 1, 0);

  const [status, setStatusState] = useState<SimStatus>("ready");
  const [snap, setSnap] = useState<Snap>({ plan: null, stage: 0, t: 0, trail: [], currentId: null });
  const [events, setEvents] = useState<SimEvent[]>([]);
  const [stats, setStats] = useState({ delivered: 0, failed: 0 });
  const [srcPick, setSrcPick] = useState("");
  const [dstPick, setDstPick] = useState("");
  const [speed, setSpeedState] = useState(1);
  const [reply, setReply] = useState(false);
  const [transmissionMode, setTransmissionMode] = useState<TransmissionMode>("unicast");
  const [relayEndDevices, setRelayEndDevices] = useState(false);
  const replyRef = useRef(false);

  useEffect(() => {
    world.current = { devices, links };
  });

  // effective source/destination: the user's pick if still valid, otherwise sensible defaults
  const ends = devices.filter((d) => d.type === "pc" || d.type === "laptop" || d.type === "server");
  const srcId = ends.some((d) => d.id === srcPick) ? srcPick : ends[0]?.id ?? "";
  const dstId =
    ends.some((d) => d.id === dstPick) && dstPick !== srcId
      ? dstPick
      : ends.find((d) => d.id !== srcId)?.id ?? "";

  const log = useCallback((text: string, level: SimEvent["level"] = "info") => {
    const id = ++eventId.current;
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setEvents((prev) => [...prev, { id, time, text, level }].slice(-200));
  }, []);

  const setStatus = useCallback((s: SimStatus) => {
    core.current.status = s;
    setStatusState(s);
  }, []);

  const publish = useCallback(() => {
    const c = core.current;
    setSnap({ plan: c.plan, stage: c.stage, t: c.t, trail: [...c.trail], currentId: c.currentId });
    tick();
  }, []);

  // ---- animation loop -------------------------------------------------
  useEffect(() => {
    if (status !== "running") return;
    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const c = core.current;
      if (c.status !== "running" || !c.plan) return;
      const plan = c.plan;
      const dt = Math.min(now - last, 50);
      last = now;

      if (c.logged !== c.stage) {
        plan.stages[c.stage].start.forEach((l) => log(l));
        c.logged = c.stage;
      }
      c.t += (dt * c.speed) / STAGE_MS;
      const half = plan.stages[c.stage].hops[0];
      c.currentId = c.t < 0.5 ? half.from : half.to;

      if (c.t >= 1) {
        const stage = plan.stages[c.stage];
        stage.end.forEach((l, i) => log(l, stage.delivers && i === 0 ? "ok" : "info"));
        stage.hops.forEach((h) => h.kind !== "flood" && c.trail.add(h.linkId));
        const deliveries = stage.deliveryCount ?? (stage.delivers ? 1 : 0);
        if (deliveries > 0) setStats((s) => ({ ...s, delivered: s.delivered + deliveries }));
        c.currentId = stage.hops[0].to;
        c.stage += 1;
        c.t = 0;
        if (c.stage >= plan.stages.length) {
          plan.failures.forEach((failure) => log(failure, "error"));
          if (plan.failures.length > 0)
            setStats((s) => ({ ...s, failed: s.failed + plan.failures.length }));
          c.plan = null;
          c.stage = 0;
          c.stepOnly = false;
          log(
            plan.failures.length > 0
              ? "Transmission completed with unreachable destination branches."
              : "Transmission completed.",
            plan.failures.length > 0 ? "info" : "ok",
          );
          setStatus("completed");
          publish();
          return;
        }
        if (c.stepOnly) {
          c.stepOnly = false;
          setStatus("paused");
          publish();
          return;
        }
      }
      publish();
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [status, log, publish, setStatus]);

  // ---- commands ---------------------------------------------------------
  /** Creates a packet waiting at the source. Returns false (and logs why) on failure. */
  const prepare = useCallback((): boolean => {
    const c = core.current;
    if (c.plan) return true;
    const { devices: ds, links: ls } = world.current;
    const result = planTransmission(ds, ls, srcId, dstId, {
      reply: replyRef.current,
      mode: transmissionMode,
      relayEndDevices,
      packetId: `packet-${++packetId.current}`,
    });
    if (!result.ok) {
      log(result.reason, "error");
      setStats((s) => ({ ...s, failed: s.failed + 1 }));
      c.trail = new Set();
      setStatus("stopped");
      publish();
      return false;
    }
    c.plan = result.plan;
    c.stage = 0;
    c.t = 0;
    c.logged = -1;
    c.stepOnly = false;
    c.trail = new Set();
    c.currentId = srcId;
    log(result.plan.created);
    setStatus("ready");
    publish();
    return true;
  }, [srcId, dstId, transmissionMode, relayEndDevices, log, publish, setStatus]);

  const send = useCallback(() => {
    const s = core.current.status;
    if (s === "running" || s === "paused") return;
    if (core.current.plan) {
      log("A packet is already waiting at the source. Press Start or Step.");
      return;
    }
    prepare();
  }, [log, prepare]);

  const start = useCallback(() => {
    const s = core.current.status;
    if (s === "running") return; // guard against duplicate loops
    if (s === "paused") {
      setStatus("running");
      return;
    }
    if (!prepare()) return;
    core.current.stepOnly = false;
    setStatus("running");
  }, [prepare, setStatus]);

  const pause = useCallback(() => {
    if (core.current.status !== "running") return;
    core.current.stepOnly = false;
    setStatus("paused");
    publish();
  }, [publish, setStatus]);

  const resume = useCallback(() => {
    if (core.current.status === "paused") setStatus("running");
  }, [setStatus]);

  const step = useCallback(() => {
    const c = core.current;
    if (c.status === "running") {
      c.stepOnly = true; // finish this hop, then pause
      return;
    }
    if (c.status !== "paused" && !prepare()) return;
    c.stepOnly = true;
    setStatus("running");
  }, [prepare, setStatus]);

  const stop = useCallback(
    (reason = "Simulation stopped. The packet was removed.") => {
      const c = core.current;
      if (!c.plan && c.status !== "running" && c.status !== "paused") return;
      c.plan = null;
      c.stage = 0;
      c.t = 0;
      c.stepOnly = false;
      log(reason);
      setStatus("stopped");
      publish();
    },
    [log, publish, setStatus],
  );

  const reset = useCallback(() => {
    const c = core.current;
    c.plan = null;
    c.stage = 0;
    c.t = 0;
    c.logged = -1;
    c.stepOnly = false;
    c.trail = new Set();
    c.currentId = null;
    setEvents([]);
    setStats({ delivered: 0, failed: 0 });
    setStatus("ready");
    publish();
  }, [publish, setStatus]);

  const clearLog = useCallback(() => {
    setEvents([]);
    setStats({ delivered: 0, failed: 0 });
  }, []);

  /** Call whenever devices/links are added or removed. */
  const networkChanged = useCallback(() => {
    if (core.current.plan) stop("The network changed, so the transmission was stopped.");
  }, [stop]);

  const setSpeed = useCallback((v: number) => {
    core.current.speed = v;
    setSpeedState(v);
  }, []);

  const toggleReply = useCallback((v: boolean) => {
    replyRef.current = v;
    setReply(v);
  }, []);

  // ---- derived view data --------------------------------------------------
  const byId = new Map(devices.map((d) => [d.id, d] as const));
  const packets: PacketVisual[] = [];
  const activeLinkIds: string[] = [];
  let hopLabel = "";
  const hopCount = snap.plan?.hopCount ?? 0;
  const hopsCompleted = snap.plan
    ? snap.plan.stages.slice(0, snap.stage).reduce((count, stage) => count + stage.hops.length, 0)
    : 0;
  if (snap.plan) {
    const stage = snap.plan.stages[snap.stage];
    hopLabel = stage.label;
    const idle = snap.t === 0 && status !== "running";
    stage.hops.forEach((h, i) => {
      if (idle && i > 0) return;
      const a = byId.get(h.from);
      const b = byId.get(h.to);
      if (!a || !b) return;
      packets.push({
        id: `${snap.stage}-${i}`,
        x: a.x + (b.x - a.x) * snap.t,
        y: a.y + (b.y - a.y) * snap.t,
        angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
        opacity: h.kind === "flood" ? Math.max(0.15, 1 - snap.t) : 1,
        kind: h.kind,
      });
      if (!idle || snap.t > 0) activeLinkIds.push(h.linkId);
    });
  }

  return {
    status, events, stats, speed, reply, transmissionMode, relayEndDevices, srcId, dstId,
    hasPacket: !!snap.plan,
    packetId: snap.plan?.id ?? "",
    hopCount,
    hopsCompleted,
    packets, activeLinkIds, hopLabel,
    currentId: snap.currentId,
    trailIds: snap.trail,
    setSrc: setSrcPick, setDst: setDstPick, setSpeed, toggleReply,
    setTransmissionMode, setRelayEndDevices,
    send, start, pause, resume, step, stop, reset, clearLog, networkChanged,
  };
}
