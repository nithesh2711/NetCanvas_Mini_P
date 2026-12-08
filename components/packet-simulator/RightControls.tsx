"use client";

import type { FieldKey } from "@/lib/packet-simulator/validation";
import type { Snapshot } from "@/lib/packet-simulator/snapshot";
import {
  LIMITS,
  type PsDevice,
  type TransmissionMode,
} from "@/lib/packet-simulator/types";
import { NumberField, cx, field } from "./ui";

export interface FormState {
  packetText: string;
  bandwidthText: string;
  senderText: string;
  queueText: string;
  sizeText: string;
  delayText: string;
  mode: TransmissionMode;
  sourceId: string;
  destId: string;
  allowRelay: boolean;
  serverReplies: boolean;
  retransmit: boolean;
  maxRetries: number;
}

interface Props {
  form: FormState;
  setForm: (p: Partial<FormState>) => void;
  errors: Record<FieldKey, string | null>;
  endDevices: PsDevice[];
  sourceId: string;
  destId: string;
  runError: string | null;
}

export default function RightControls(p: Props) {
  const { form, setForm, errors, endDevices } = p;
  const multi = form.mode === "multilink";
  const dstOptions = endDevices.filter((d) => d.id !== p.sourceId);

  return (
    <div className="h-full min-h-0 overflow-y-auto rounded-xl border border-[var(--nc-border)] bg-[var(--nc-surface)] p-2">
      <h2 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[var(--nc-muted)]">
        Packet transmission
      </h2>

      <div className="min-w-0 space-y-1.5">
          {endDevices.length < 2 && (
            <p className="rounded-lg border border-dashed border-[var(--nc-border)] px-2 py-1 text-[11px] text-[var(--nc-muted)]">
              Add at least two end devices (PC, Laptop or Server) to send a packet.
            </p>
          )}

          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <label htmlFor="ps-src" className="mb-0.5 block text-[11px] font-semibold text-[var(--nc-muted)]">
                Source device
              </label>
              <select
                id="ps-src"
                className={field}
                value={p.sourceId}
                disabled={!endDevices.length}
                onChange={(e) => setForm({ sourceId: e.target.value })}
              >
                {!endDevices.length && <option value="">No end devices</option>}
                {endDevices.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ps-dst" className="mb-0.5 block text-[11px] font-semibold text-[var(--nc-muted)]">
                Destination device
              </label>
              <select
                id="ps-dst"
                className={field}
                value={p.destId}
                disabled={multi || !dstOptions.length}
                onChange={(e) => setForm({ destId: e.target.value })}
              >
                {multi && <option value="">All other end devices</option>}
                {!multi && !dstOptions.length && <option value="">No other end device</option>}
                {!multi &&
                  dstOptions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <fieldset className="space-y-0.5">
            <legend className="text-[11px] font-semibold text-[var(--nc-muted)]">Transmission mode</legend>
            <label className="flex items-center gap-1.5 text-xs">
              <input
                type="radio"
                name="ps-mode"
                checked={form.mode === "unicast"}
                onChange={() => setForm({ mode: "unicast" })}
              />
              Single path (unicast)
            </label>
            <label className="flex items-center gap-1.5 text-xs">
              <input
                type="radio"
                name="ps-mode"
                checked={form.mode === "multilink"}
                onChange={() => setForm({ mode: "multilink" })}
              />
              Send to all connected devices (multi-link)
            </label>
          </fieldset>

          <div className="space-y-0.5">
            <label className="flex items-center gap-1.5 text-xs">
              <input
                type="checkbox"
                checked={form.allowRelay}
                onChange={(e) => setForm({ allowRelay: e.target.checked })}
              />
              Allow end-device relay (educational)
            </label>
            <label className="flex items-center gap-1.5 text-xs">
              <input
                type="checkbox"
                checked={form.serverReplies}
                onChange={(e) => setForm({ serverReplies: e.target.checked })}
              />
              Server replies
            </label>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <NumberField
              id="ps-packets"
              label="Number of packets"
              unit="packets"
              min={LIMITS.packets.min}
              max={LIMITS.packets.max}
              text={form.packetText}
              onText={(v) => setForm({ packetText: v })}
              error={errors.packetText}
            />
            <NumberField
              id="ps-bw"
              label="Bandwidth"
              unit="Mbps"
              min={LIMITS.bandwidth.min}
              max={LIMITS.bandwidth.max}
              text={form.bandwidthText}
              onText={(v) => setForm({ bandwidthText: v })}
              error={errors.bandwidthText}
            />
          </div>

          <details className="rounded-lg border border-[var(--nc-border)] px-2 py-1">
            <summary className="cursor-pointer text-[11px] font-semibold text-[var(--nc-muted)]">
              Advanced settings
            </summary>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              <NumberField
                id="ps-queue"
                label="Queue capacity"
                unit="packets"
                min={LIMITS.queue.min}
                max={LIMITS.queue.max}
                text={form.queueText}
                onText={(v) => setForm({ queueText: v })}
                error={errors.queueText}
              />
              <NumberField
                id="ps-sender"
                label="Sender rate"
                unit="Mbps"
                min={LIMITS.senderRate.min}
                max={LIMITS.senderRate.max}
                text={form.senderText}
                onText={(v) => setForm({ senderText: v })}
                error={errors.senderText}
              />
              <NumberField
                id="ps-size"
                label="Packet size"
                unit="bytes"
                min={LIMITS.packetSize.min}
                max={LIMITS.packetSize.max}
                text={form.sizeText}
                onText={(v) => setForm({ sizeText: v })}
                error={errors.sizeText}
              />
              <NumberField
                id="ps-delay"
                label="Link delay"
                unit="ms"
                min={LIMITS.linkDelay.min}
                max={LIMITS.linkDelay.max}
                text={form.delayText}
                onText={(v) => setForm({ delayText: v })}
                error={errors.delayText}
              />
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs">
                <input
                  type="checkbox"
                  checked={form.retransmit}
                  onChange={(e) => setForm({ retransmit: e.target.checked })}
                />
                Retransmit dropped packets
              </label>
              <label className="flex items-center gap-1 text-xs">
                up to
                <select
                  className={cx(field, "!w-14")}
                  value={form.maxRetries}
                  disabled={!form.retransmit}
                  onChange={(e) => setForm({ maxRetries: Number(e.target.value) })}
                  aria-label="Maximum retransmissions"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                retries
              </label>
            </div>
          </details>

          {p.runError && (
            <p role="alert" className="text-[11px] text-red-500">
              {p.runError}
            </p>
          )}
      </div>
    </div>
  );
}