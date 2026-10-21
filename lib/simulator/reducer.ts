// lib/simulator/reducer.ts
// Single source of truth for devices and connections.
import { clampPoint, makeId, nextName } from "./graph";
import type { DeviceType, SimDevice, SimLink } from "./types";

export interface WsState {
  devices: SimDevice[];
  links: SimLink[];
}

export type WsAction =
  | { type: "add"; id: string; deviceType: DeviceType; x: number; y: number }
  | { type: "move"; id: string; x: number; y: number }
  | { type: "rename"; id: string; name: string }
  | { type: "delete-device"; id: string }
  | { type: "add-link"; id: string; a: string; b: string }
  | { type: "delete-link"; id: string }
  | { type: "clear" }
  | { type: "load"; state: WsState };

export const emptyWs: WsState = { devices: [], links: [] };

export function wsReducer(state: WsState, action: WsAction): WsState {
  switch (action.type) {
    case "add": {
      const p = clampPoint(action.x, action.y);
      const device: SimDevice = {
        id: action.id,
        type: action.deviceType,
        name: nextName(state.devices, action.deviceType),
        x: p.x,
        y: p.y,
      };
      return { ...state, devices: [...state.devices, device] };
    }
    case "move": {
      const p = clampPoint(action.x, action.y);
      return {
        ...state,
        devices: state.devices.map((d) => (d.id === action.id ? { ...d, x: p.x, y: p.y } : d)),
      };
    }
    case "rename":
      return {
        ...state,
        devices: state.devices.map((d) => (d.id === action.id ? { ...d, name: action.name.trim() } : d)),
      };
    case "delete-device":
      return {
        devices: state.devices.filter((d) => d.id !== action.id),
        links: state.links.filter((l) => l.a !== action.id && l.b !== action.id),
      };
    case "add-link":
      return { ...state, links: [...state.links, { id: action.id, a: action.a, b: action.b }] };
    case "delete-link":
      return { ...state, links: state.links.filter((l) => l.id !== action.id) };
    case "clear":
      return emptyWs;
    case "load":
      return action.state;
  }
}

/** PC-1 → Switch-1 → Router-1 → Server-1 */
export function exampleNetwork(): WsState {
  const pc = { id: makeId("dev"), type: "pc" as const, name: "PC-1", x: 130, y: 300 };
  const sw = { id: makeId("dev"), type: "switch" as const, name: "Switch-1", x: 380, y: 300 };
  const rt = { id: makeId("dev"), type: "router" as const, name: "Router-1", x: 620, y: 300 };
  const sv = { id: makeId("dev"), type: "server" as const, name: "Server-1", x: 870, y: 300 };
  return {
    devices: [pc, sw, rt, sv],
    links: [
      { id: makeId("link"), a: pc.id, b: sw.id },
      { id: makeId("link"), a: sw.id, b: rt.id },
      { id: makeId("link"), a: rt.id, b: sv.id },
    ],
  };
}
