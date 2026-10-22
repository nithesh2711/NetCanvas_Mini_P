// app/network-topology/interactive/page.tsx
// Move this folder if your Network Topology page uses a different URL
// (and update TOPOLOGY_PATH in lib/simulator/routes.ts to match).
// If your other pages wrap their content in <AppShell>, do the same here.
import type { Metadata } from "next";
import InteractiveSimulator from "@/components/simulator/InteractiveSimulator";

export const metadata: Metadata = {
  title: "Interactive Network Simulator | NetCanvas",
};

export default function InteractiveSimulatorPage() {
  return <InteractiveSimulator />;
}
