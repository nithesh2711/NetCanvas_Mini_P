// lib/packet-simulator/engine.ts
// Deterministic discrete-event simulation of FIFO output queues with finite capacity.
// No randomness: identical inputs always give identical results.
import { isEnd } from "@/lib/simulator/devices";
import { findPath, makeGraph } from "./graph";
import {
  LIMITS,
  REPLY_SIZE_BYTES,
  type DeviceType,
  type DropRec,
  type PacketKind,
  type PsDevice,
  type PsLink,
  type RetxRec,
  type RunOutcome,
  type Segment,
  type SimConfig,
  type SimEvent,
  type UnitRec,
  type EventKind,
} from "./types";

class MinHeap<T> {
  private a: T[] = [];
  private cmp: (x: T, y: T) => number;
  constructor(cmp: (x: T, y: T) => number) {
    this.cmp = cmp;
  }
  get size() {
    return this.a.length;
  }
  push(v: T) {
    const a = this.a;
    a.push(v);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.cmp(a[i], a[p]) >= 0) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop(): T | undefined {
    const a = this.a;
    if (!a.length) return undefined;
    const top = a[0];
    const last = a.pop() as T;
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && this.cmp(a[l], a[m]) < 0) m = l;
        if (r < a.length && this.cmp(a[r], a[m]) < 0) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
}

interface Pkt {
  unit: UnitRec;
  attempt: number;
  kind: PacketKind;
  path: string[];
}
interface Ev {
  t: number;
  seq: number;
  type: "emit" | "arrive" | "retx";
  pkt: Pkt;
  at: number;
}
interface Chan {
  busyUntil: number;
  waits: number[];
  head: number;
  peak: number;
}

const fail = (error: string): RunOutcome => ({ ok: false, error });

function verb(type: DeviceType): string {
  switch (type) {
    case "hub":
      return "repeats";
    case "switch":
      return "switches";
    case "router":
      return "routes";
    default:
      return "relays";
  }
}

export function runSimulation(devices: PsDevice[], links: PsLink[], cfg: SimConfig): RunOutcome {
  const g = makeGraph(devices, links, cfg.allowRelay);
  const nm = (id: string) => g.dev.get(id)?.name ?? id;

  /* ---------- validate the scenario ---------- */
  const src = g.dev.get(cfg.sourceId);
  if (!src || !isEnd(src.type)) return fail("Choose a source end device (PC, Laptop or Server).");

  const warnings: string[] = [];
  const targets: string[] = [];
  const paths = new Map<string, string[]>();

  if (cfg.mode === "unicast") {
    const d = cfg.destinationId ? g.dev.get(cfg.destinationId) : undefined;
    if (!d || !isEnd(d.type)) return fail("Choose a destination end device (PC, Laptop or Server).");
    if (d.id === src.id) return fail("Source and destination must be different devices.");
    const p = findPath(src.id, d.id, g);
    if (!p) {
      return fail(
        `No usable path from ${src.name} to ${d.name}. Connect them with links. End devices only forward traffic when "Allow end-device relay" is on.`,
      );
    }
    targets.push(d.id);
    paths.set(d.id, p);
  } else {
    for (const dv of devices) {
      if (dv.id === src.id || !isEnd(dv.type)) continue;
      const p = findPath(src.id, dv.id, g);
      if (p) {
        targets.push(dv.id);
        paths.set(dv.id, p);
      } else {
        warnings.push(`${dv.name} is not reachable from ${src.name} and was skipped.`);
      }
    }
    if (!targets.length) return fail("No other end device is reachable from the source.");
  }

  const total = cfg.packetCount * targets.length;
  if (total > LIMITS.maxTotalUnits) {
    return fail(
      `This run would create ${total.toLocaleString("en-US")} packets (${cfg.packetCount.toLocaleString("en-US")} × ${targets.length} targets). The limit is ${LIMITS.maxTotalUnits.toLocaleString("en-US")}. Lower the packet count.`,
    );
  }

  /* ---------- state ---------- */
  const units: UnitRec[] = [];
  const segments: Segment[] = [];
  const drops: DropRec[] = [];
  const retransmits: RetxRec[] = [];
  const events: SimEvent[] = [];
  const chans = new Map<string, Chan>();
  let ghostCopies = 0;

  const heap = new MinHeap<Ev>((a, b) => a.t - b.t || a.seq - b.seq);
  let seq = 0;
  const push = (t: number, type: Ev["type"], pkt: Pkt, at: number) =>
    heap.push({ t, seq: seq++, type, pkt, at });

  const log = (t: number, kind: EventKind, text: string, unit?: number, deviceId?: string) => {
    events.push({ t, kind, text, unit, deviceId });
  };
  const lab = (p: Pkt) => p.unit.label + (p.attempt > 1 ? ` (retry ${p.attempt - 1})` : "");

  /* ---------- create data units ---------- */
  const emitInterval = (cfg.packetSizeBytes * 8) / (cfg.senderRateMbps * 1000); // ms
  for (let s = 1; s <= cfg.packetCount; s++) {
    for (const tg of targets) {
      const id = units.length + 1;
      units.push({
        id,
        kind: "data",
        label: targets.length > 1 ? `Packet ${s}→${nm(tg)}` : `Packet ${s}`,
        seq: s,
        srcId: src.id,
        dstId: tg,
        emitT: (id - 1) * emitInterval,
        attempts: 1,
        deliveredT: null,
        lostT: null,
      });
    }
  }
  for (const u of units) {
    push(u.emitT, "emit", { unit: u, attempt: 1, kind: "data", path: paths.get(u.dstId)! }, 0);
  }

  /* ---------- core helpers ---------- */
  const computeRto = (path: string[]): number => {
    let minBw = Infinity;
    for (let i = 0; i < path.length - 1; i++) {
      const l = g.linkBetween(path[i], path[i + 1]);
      minBw = Math.min(minBw, l?.bandwidthMbps ?? cfg.bandwidthMbps);
    }
    const hops = path.length - 1;
    // Round-trip propagation plus the time to drain a full queue at the bottleneck.
    return 2 * hops * cfg.linkDelayMs + (cfg.queueCapacity * cfg.packetSizeBytes * 8) / (minBw * 1000);
  };

  const onDrop = (pkt: Pkt, from: string, link: PsLink, t: number) => {
    if (pkt.kind === "ghost") return;
    const kind = pkt.kind;
    drops.push({ unit: pkt.unit.id, attempt: pkt.attempt, kind, deviceId: from, linkId: link.id, t });
    log(
      t,
      "drop",
      `${lab(pkt)} DROPPED at ${nm(from)}: output queue full (${cfg.queueCapacity}/${cfg.queueCapacity})`,
      pkt.unit.id,
      from,
    );
    if (kind === "data" && cfg.retransmit && pkt.attempt <= cfg.maxRetries) {
      const next: Pkt = { unit: pkt.unit, attempt: pkt.attempt + 1, kind: "data", path: pkt.path };
      pkt.unit.attempts = next.attempt;
      push(t + computeRto(pkt.path), "retx", next, 0);
    } else {
      pkt.unit.lostT = t;
    }
  };

  const enqueue = (link: PsLink, from: string, to: string, pkt: Pkt, at: number, t: number) => {
    const key = `${link.id}|${from}`;
    let ch = chans.get(key);
    if (!ch) {
      ch = { busyUntil: 0, waits: [], head: 0, peak: 0 };
      chans.set(key, ch);
    }
    while (ch.head < ch.waits.length && ch.waits[ch.head] <= t) ch.head++;
    if (ch.head > 1024) {
      ch.waits = ch.waits.slice(ch.head);
      ch.head = 0;
    }
    const waiting = ch.waits.length - ch.head;
    const bw = link.bandwidthMbps ?? cfg.bandwidthMbps;
    const size = pkt.kind === "reply" ? REPLY_SIZE_BYTES : cfg.packetSizeBytes;
    const txTime = (size * 8) / (bw * 1000);

    let txStart = t;
    if (ch.busyUntil > t) {
      if (waiting >= cfg.queueCapacity) {
        onDrop(pkt, from, link, t);
        return;
      }
      txStart = ch.busyUntil;
      ch.waits.push(txStart);
      ch.peak = Math.max(ch.peak, waiting + 1);
    }
    const txEnd = txStart + txTime;
    ch.busyUntil = txEnd;
    const arrive = txEnd + cfg.linkDelayMs;
    segments.push({
      unit: pkt.unit.id,
      attempt: pkt.attempt,
      kind: pkt.kind,
      linkId: link.id,
      from,
      to,
      enqueueT: t,
      txStartT: txStart,
      txEndT: txEnd,
      arriveT: arrive,
    });
    if (pkt.kind !== "ghost" && txStart > t) {
      log(
        t,
        "queued",
        `${lab(pkt)} waits in ${nm(from)}'s queue (${waiting + 1}/${cfg.queueCapacity}) until the link is free`,
        pkt.unit.id,
        from,
      );
    }
    push(arrive, "arrive", pkt, at + 1);
  };

  const sendFrom = (pkt: Pkt, at: number, t: number) => {
    const from = pkt.path[at];
    const to = pkt.path[at + 1];
    const link = g.linkBetween(from, to);
    if (!link) return;
    enqueue(link, from, to, pkt, at, t);
  };

  let flushed = 0;
  void flushed;

  const onArrive = (pkt: Pkt, at: number, now: number) => {
    if (pkt.kind === "ghost") return; // a hub's extra copy is simply discarded by the neighbour
    const dev = g.dev.get(pkt.path[at]);
    if (!dev) return;
    const isLast = at === pkt.path.length - 1;

    if (isLast) {
      pkt.unit.deliveredT = now;
      if (pkt.kind === "data") {
        log(now, "deliver", `${lab(pkt)} delivered to ${dev.name}`, pkt.unit.id, dev.id);
        if (cfg.serverReplies && dev.type === "server") {
          const parent = pkt.unit;
          const rp = findPath(dev.id, parent.srcId, g);
          if (rp) {
            const ru: UnitRec = {
              id: units.length + 1,
              kind: "reply",
              label: `Reply to ${parent.label}`,
              seq: parent.seq,
              srcId: dev.id,
              dstId: parent.srcId,
              emitT: now,
              attempts: 1,
              deliveredT: null,
              lostT: null,
              replyOf: parent.id,
            };
            parent.replyId = ru.id;
            units.push(ru);
            log(now, "reply", `${dev.name} sends a reply for ${parent.label}`, ru.id, dev.id);
            sendFrom({ unit: ru, attempt: 1, kind: "reply", path: rp }, 0, now);
          }
        }
      } else {
        log(now, "deliver", `${pkt.unit.label} delivered to ${dev.name}`, pkt.unit.id, dev.id);
      }
      return;
    }

    const next = pkt.path[at + 1];
    log(
      now,
      "forward",
      `${lab(pkt)} reaches ${dev.name}, which ${verb(dev.type)} it toward ${nm(next)}`,
      pkt.unit.id,
      dev.id,
    );

    if (dev.type === "hub") {
      // A hub repeats the signal on every other port (shared medium).
      for (const { link, other } of g.adj.get(dev.id) ?? []) {
        if (other === pkt.path[at - 1] || other === next) continue;
        ghostCopies++;
        enqueue(
          link,
          dev.id,
          other,
          { unit: pkt.unit, attempt: pkt.attempt, kind: "ghost", path: [dev.id, other] },
          0,
          now,
        );
      }
    }
    sendFrom(pkt, at, now);
  };

  /* ---------- run ---------- */
  for (let ev = heap.pop(); ev; ev = heap.pop()) {
    const now = ev.t;
    if (ev.type === "emit") {
      log(
        now,
        "emit",
        `${lab(ev.pkt)} created at ${src.name} for ${nm(ev.pkt.unit.dstId)}`,
        ev.pkt.unit.id,
        src.id,
      );
      sendFrom(ev.pkt, 0, now);
    } else if (ev.type === "retx") {
      retransmits.push({ unit: ev.pkt.unit.id, attempt: ev.pkt.attempt, t: now });
      log(
        now,
        "retransmit",
        `${src.name} retransmits ${lab(ev.pkt)} after a timeout`,
        ev.pkt.unit.id,
        src.id,
      );
      sendFrom(ev.pkt, 0, now);
    } else {
      onArrive(ev.pkt, ev.at, now);
    }
  }

  /* ---------- finalize ---------- */
  let endT = 0;
  for (const s of segments) endT = Math.max(endT, s.arriveT);
  for (const e of events) endT = Math.max(endT, e.t);
  if (endT <= 0) endT = 1e-6;

  const eventTimes: number[] = [];
  for (const e of events) {
    if (!eventTimes.length || eventTimes[eventTimes.length - 1] !== e.t) eventTimes.push(e.t);
  }

  const peakQueueByChannel: Record<string, number> = {};
  const peakQueueByDevice: Record<string, number> = {};
  chans.forEach((c, k) => {
    peakQueueByChannel[k] = c.peak;
    const d = k.split("|")[1];
    peakQueueByDevice[d] = Math.max(peakQueueByDevice[d] ?? 0, c.peak);
  });

  const segmentsByUnit = new Map<number, Segment[]>();
  for (const s of segments) {
    if (s.kind === "ghost") continue;
    const arr = segmentsByUnit.get(s.unit);
    if (arr) arr.push(s);
    else segmentsByUnit.set(s.unit, [s]);
  }

  return {
    ok: true,
    result: {
      config: cfg,
      targets,
      primaryPath: paths.get(targets[0]) ?? [],
      warnings,
      units,
      segments,
      segmentsByUnit,
      drops,
      retransmits,
      events,
      eventTimes,
      peakQueueByChannel,
      peakQueueByDevice,
      ghostCopies,
      endT,
      totalDataUnits: total,
    },
  };
}