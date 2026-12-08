// lib/simulator/devices.ts
import type { DeviceType } from "./types";

export const DEVICE_ORDER: DeviceType[] = ["pc", "laptop", "server", "switch", "router", "hub"];

export const DEVICE_META: Record<
  DeviceType,
  { label: string; paletteLabel: string; role: "end" | "infra"; blurb: string }
> = {
  pc: { label: "PC", paletteLabel: "PC / End Device", role: "end", blurb: "A client computer. It can send and receive packets." },
  laptop: { label: "Laptop", paletteLabel: "Laptop", role: "end", blurb: "An additional end device that can send and receive packets." },
  server: { label: "Server", paletteLabel: "Server", role: "end", blurb: "Provides a service. It can receive packets and send a simple reply." },
  switch: { label: "Switch", paletteLabel: "Switch", role: "infra", blurb: "Connects devices in a local network and forwards a packet toward its destination port." },
  router: { label: "Router", paletteLabel: "Router", role: "infra", blurb: "Forwards packets between different networks." },
  hub: { label: "Hub", paletteLabel: "Hub", role: "infra", blurb: "Repeats incoming traffic on every other port (a shared connection)." },
};

export const isEnd = (t: DeviceType) => DEVICE_META[t].role === "end";
