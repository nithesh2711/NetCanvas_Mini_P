import type { Metadata } from "next";
import NetworkTopologyModule from "@/components/NetworkTopologyModule";

export const metadata: Metadata = {
  title: "Network Topologies | NetCanvas",
  description:
    "Explore Star, Bus, Ring, Mesh, Tree, and Hybrid network layouts and compare their trade-offs.",
};

export default function NetworkTopologiesPage() {
  return <NetworkTopologyModule />;
}