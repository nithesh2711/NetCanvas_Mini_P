// lib/simulator/types.ts
export type DeviceType = "pc" | "laptop" | "server" | "switch" | "router" | "hub";

export interface SimDevice {
  id: string;
  type: DeviceType;
  name: string;
  /** position in world coordinates (see WORLD_W / WORLD_H) */
  x: number;
  y: number;
}

export interface SimLink {
  id: string;
  a: string;
  b: string;
}

export type Selection = { kind: "device" | "link"; id: string } | null;
export type Tool = "select" | "connect";

/** The workspace is a fixed coordinate space that scales to the screen,
 *  so positions and connections survive resizing and rotation. */
export const WORLD_W = 1000;
export const WORLD_H = 620;
