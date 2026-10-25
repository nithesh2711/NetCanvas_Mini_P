// app/network-topology/interactive/page.tsx
// The Back link returns to the canonical Network Topologies route.
import type { Metadata } from "next";
import InteractiveSimulator from "@/components/simulator/InteractiveSimulator";

export const metadata: Metadata = {
  title: "Interactive Network Simulator | NetCanvas",
};

export default function InteractiveSimulatorPage() {
  return <InteractiveSimulator />;
}
