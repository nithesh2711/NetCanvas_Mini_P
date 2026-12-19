export const STATE_COLORS = {
  current: "#2563eb",
  final: "#16a34a",
  examining: "#eab308",
  rejected: "#dc2626",
  inactive: "#94a3b8",
} as const;

export type NodeState =
  | "current"
  | "examining"
  | "final"
  | "rejected"
  | "unvisited";
