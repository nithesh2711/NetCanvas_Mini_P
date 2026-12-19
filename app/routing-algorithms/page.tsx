import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Routing Algorithms | NetCanvas",
  description:
    "Explore distance-vector, link-state, and path-vector routing with interactive network simulations.",
};

const cards = [
  {
    href: "/routing-algorithms/dvr",
    title: "Distance Vector (DVR)",
    subtitle: "Bellman-Ford · RIP",
    description:
      "Exchange routing tables between neighbours and follow each cost update.",
  },
  {
    href: "/routing-algorithms/lsr",
    title: "Link State (LSR)",
    subtitle: "Dijkstra · OSPF",
    description:
      "Flood link-state packets, then build a shortest-path tree from any router.",
  },
  {
    href: "/routing-algorithms/pvr",
    title: "Path Vector (PVR)",
    subtitle: "AS_PATH · BGP",
    description:
      "See path advertisements, loop prevention, and business-policy route choices.",
  },
  {
    href: "/routing-algorithms/compare",
    title: "Compare algorithms",
    subtitle: "DVR vs LSR vs PVR",
    description:
      "Compare the information exchanged, route selection, and loop prevention.",
  },
];

export default function RoutingAlgorithmsPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <Link href="/" className="nc-muted text-sm hover:underline">
          ← Back to Home
        </Link>
        <h1 className="nc-section-title">Routing Algorithm Simulator</h1>
        <p className="nc-muted mt-2">
          Build a network and watch routing decisions unfold one step at a time.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="nc-card flex h-full flex-col p-5"
          >
            <span className="nc-accent-text text-sm font-semibold">
              {card.subtitle}
            </span>
            <h2 className="nc-text mt-2 text-lg font-bold">{card.title}</h2>
            <p className="nc-muted mt-2 flex-1 text-sm leading-relaxed">
              {card.description}
            </p>
            <span className="nc-accent-text mt-5 text-sm font-semibold">
              Open simulator <span aria-hidden="true">→</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
