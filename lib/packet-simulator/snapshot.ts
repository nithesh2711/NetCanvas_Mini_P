// lib/packet-simulator/snapshot.ts
// Pure function: the state of the whole simulation at simulated time `t`.
// Animation, statistics, queues and logs all derive from this, so they stay in sync.
import type { PacketKind, SimResult } from "./types";

export interface LiveStats {
  sent: number;
  delivered: number;
  lost: number;
  dropEvents: number;
  retransmissions: number;
  repliesSent: number;
  repliesDelivered: number;
  repliesDropped: number;
  resolved: number;
  lossPct: number;
  throughputMbps: number;
}

export const EMPTY_STATS: LiveStats = {
  sent: 0,
  delivered: 0,
  lost: 0,
  dropEvents: 0,
  retransmissions: 0,
  repliesSent: 0,
  repliesDelivered: 0,
  repliesDropped: 0,
  resolved: 0,
  lossPct: 0,
  throughputMbps: 0,
};

export interface MovingPacket {
  kind: PacketKind;
  from: string;
  to: string;
  f: number;
  transmitting: boolean;
}
export interface WaitingChannel {
  linkId: string;
  from: string;
  to: string;
  n: number;
}
export interface Flash {
  deviceId: string;
  age: number;
}

export interface Snapshot {
  t: number;
  stats: LiveStats;
  moving: MovingPacket[];
  movingTotal: number;
  waiting: WaitingChannel[];
  waitingByDevice: Record<string, number>;
  totalWaiting: number;
  maxChannelWaiting: number;
  handledByDevice: Record<string, number>;
  droppedByDevice: Record<string, number>;
  handledByLink: Record<string, number>;
  dropFlashes: Flash[];
  deliverFlashes: Flash[];
  lastEventIdx: number;
  timeProgress: number;
}

const MAX_MOVING = 600;

export function snapshotAt(res: SimResult, t: number): Snapshot {
  const fade = Math.max(res.endT * 0.05, 1e-6);

  let sent = 0;
  let delivered = 0;
  let lost = 0;
  let resolved = 0;
  let repliesSent = 0;
  let repliesDelivered = 0;
  let repliesDropped = 0;
  let dropEvents = 0;
  let retransmissions = 0;
  const deliverFlashes: Flash[] = [];
  const dropFlashes: Flash[] = [];

  for (const u of res.units) {
    if (u.kind === "data") {
      if (u.emitT <= t) sent++;
      if (u.deliveredT !== null && u.deliveredT <= t) {
        delivered++;
        resolved++;
        const age = (t - u.deliveredT) / fade;
        if (age < 1) deliverFlashes.push({ deviceId: u.dstId, age });
      } else if (u.lostT !== null && u.lostT <= t) {
        lost++;
        resolved++;
      }
    } else {
      if (u.emitT <= t) repliesSent++;
      if (u.deliveredT !== null && u.deliveredT <= t) repliesDelivered++;
    }
  }

  const droppedByDevice: Record<string, number> = {};
  for (const d of res.drops) {
    if (d.t > t) continue;
    if (d.kind === "data") dropEvents++;
    else repliesDropped++;
    droppedByDevice[d.deviceId] = (droppedByDevice[d.deviceId] ?? 0) + 1;
    const age = (t - d.t) / fade;
    if (age < 1) dropFlashes.push({ deviceId: d.deviceId, age });
  }
  for (const r of res.retransmits) if (r.t <= t) retransmissions++;

  const moving: MovingPacket[] = [];
  let movingTotal = 0;
  const waitMap = new Map<string, WaitingChannel>();
  const waitingByDevice: Record<string, number> = {};
  const handledByDevice: Record<string, number> = {};
  const handledByLink: Record<string, number> = {};
  let totalWaiting = 0;

  for (const s of res.segments) {
    if (s.enqueueT > t) continue;
    if (s.kind !== "ghost") {
      handledByDevice[s.from] = (handledByDevice[s.from] ?? 0) + 1;
      handledByLink[s.linkId] = (handledByLink[s.linkId] ?? 0) + 1;
    }
    if (t < s.txStartT) {
      totalWaiting++;
      waitingByDevice[s.from] = (waitingByDevice[s.from] ?? 0) + 1;
      const key = `${s.linkId}|${s.from}`;
      const w = waitMap.get(key);
      if (w) w.n++;
      else waitMap.set(key, { linkId: s.linkId, from: s.from, to: s.to, n: 1 });
    } else if (t < s.arriveT) {
      movingTotal++;
      if (moving.length < MAX_MOVING) {
        const span = s.arriveT - s.txStartT;
        moving.push({
          kind: s.kind,
          from: s.from,
          to: s.to,
          f: span > 0 ? (t - s.txStartT) / span : 1,
          transmitting: t < s.txEndT,
        });
      }
    }
  }

  const waiting = Array.from(waitMap.values());
  let maxChannelWaiting = 0;
  for (const w of waiting) maxChannelWaiting = Math.max(maxChannelWaiting, w.n);

  // last visible event (events are chronological)
  let lo = 0;
  let hi = res.events.length - 1;
  let lastEventIdx = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (res.events[mid].t <= t) {
      lastEventIdx = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }

  const deliveredBits = delivered * res.config.packetSizeBytes * 8;
  return {
    t,
    stats: {
      sent,
      delivered,
      lost,
      dropEvents,
      retransmissions,
      repliesSent,
      repliesDelivered,
      repliesDropped,
      resolved,
      lossPct: sent > 0 ? (lost / sent) * 100 : 0,
      throughputMbps: t > 0 ? deliveredBits / (t * 1000) : 0,
    },
    moving,
    movingTotal,
    waiting,
    waitingByDevice,
    totalWaiting,
    maxChannelWaiting,
    handledByDevice,
    droppedByDevice,
    handledByLink,
    dropFlashes,
    deliverFlashes,
    lastEventIdx,
    timeProgress: res.endT > 0 ? Math.max(0, Math.min(1, t / res.endT)) : 0,
  };
}

/** First event time strictly after `t`, or undefined. */
export function nextEventTime(times: number[], t: number): number | undefined {
  let lo = 0;
  let hi = times.length - 1;
  let ans: number | undefined;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (times[mid] > t + 1e-12) {
      ans = times[mid];
      hi = mid - 1;
    } else lo = mid + 1;
  }
  return ans;
}