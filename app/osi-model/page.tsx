import type { Metadata } from "next";
import OsiModule from "@/components/osi";

export const metadata: Metadata = {
  title: "OSI Model | NetCanvas",
  description:
    "Explore all seven OSI layers and visualize encapsulation, transmission and decapsulation.",
};

export default function Page() {
  return <OsiModule />;
}