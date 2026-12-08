import type { Metadata } from "next";
import PacketSimulator from "@/components/packet-simulator/PacketSimulator";

export const metadata: Metadata = {
  title: "Packet Simulator | NetCanvas",
};

export default function Page() {
  return <PacketSimulator />;
}