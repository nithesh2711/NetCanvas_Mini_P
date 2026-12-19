import Link from "next/link";
import BackNav from "../../../components/routing/BackNav";

type Row = {
  feature: string;
  dvr: string;
  lsr: string;
  pvr: string;
};

const rows: Row[] = [
  {
    feature: "Full name",
    dvr: "Distance Vector Routing",
    lsr: "Link State Routing",
    pvr: "Path Vector Routing",
  },
  {
    feature: "Core method",
    dvr: "Distributed Bellman-Ford updates",
    lsr: "Dijkstra shortest-path calculation",
    pvr: "Policy-based selection from advertised paths",
  },
  {
    feature: "Information sent",
    dvr: "Destination and distance entries",
    lsr: "Router's links, costs, and LSP sequence number",
    pvr: "Destination, AS_PATH, and route attributes",
  },
  {
    feature: "Distribution",
    dvr: "Sent to direct neighbours",
    lsr: "LSPs flooded within each connected component",
    pvr: "Exchanged with neighbouring autonomous systems",
  },
  {
    feature: "Network knowledge",
    dvr: "Neighbour-advertised distances",
    lsr: "Topology in the router's LSDB; disconnected components remain separate",
    pvr: "Routes and AS paths learned through advertisements",
  },
  {
    feature: "Route selection",
    dvr: "Minimum link cost plus neighbour's advertised distance",
    lsr: "Shortest-path tree rooted at the calculating router",
    pvr: "Local policy first, then AS_PATH length and tie-break",
  },
  {
    feature: "Loop-related behavior",
    dvr: "Split Horizon omits a route back; Poison Reverse advertises it with infinity. Both mitigate some loops.",
    lsr: "Sequence numbers identify duplicate/outdated LSPs; SPF uses the current LSDB.",
    pvr: "Rejects an advertisement when the receiving AS is already in AS_PATH.",
  },
  {
    feature: "Response to a failure",
    dvr: "Bad news propagates through neighbour updates; count-to-infinity is possible.",
    lsr: "Updated LSPs are flooded within the affected connected component, then SPF is recalculated.",
    pvr: "Route changes propagate through advertisements and may involve path exploration.",
  },
  {
    feature: "Typical trade-off",
    dvr: "Simple information exchange, but limited network-wide visibility.",
    lsr: "Each router stores topology data and performs SPF calculations.",
    pvr: "Supports inter-domain policy, with more complex route attributes and configuration.",
  },
  {
    feature: "Common protocol example",
    dvr: "RIP",
    lsr: "OSPF",
    pvr: "BGP",
  },
];

const algorithms = [
  { href: "/routing-algorithms/dvr", label: "Open DVR" },
  { href: "/routing-algorithms/lsr", label: "Open LSR" },
  { href: "/routing-algorithms/pvr", label: "Open PVR" },
];

export default function ComparePage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <BackNav />
        <h1 className="nc-section-title">DVR vs LSR vs PVR</h1>
        <p className="nc-muted">
          Compare the information each method exchanges, how it chooses routes,
          and how it responds to failures.
        </p>
        <nav aria-label="Open a routing simulation" className="flex flex-wrap gap-2">
          {algorithms.map((algorithm) => (
            <Link
              key={algorithm.href}
              href={algorithm.href}
              className="nc-btn-outline nc-focus"
            >
              {algorithm.label}
            </Link>
          ))}
        </nav>
      </header>

      <div className="nc-card hidden overflow-x-auto md:block">
        <table className="w-full min-w-[48rem] text-sm">
          <thead className="nc-accent-soft">
            <tr>
              <th scope="col" className="p-3 text-left">Feature</th>
              <th scope="col" className="p-3 text-left">DVR</th>
              <th scope="col" className="p-3 text-left">LSR</th>
              <th scope="col" className="p-3 text-left">PVR</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.feature} className="border-t nc-border align-top">
                <th scope="row" className="p-3 text-left font-semibold">
                  {row.feature}
                </th>
                <td className="p-3">{row.dvr}</td>
                <td className="p-3">{row.lsr}</td>
                <td className="p-3">{row.pvr}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-4 md:hidden">
        {(
          [
            ["Distance Vector (DVR)", "dvr"],
            ["Link State (LSR)", "lsr"],
            ["Path Vector (PVR)", "pvr"],
          ] as const
        ).map(([title, key]) => (
          <section key={key} className="nc-card p-4">
            <h2 className="nc-accent-text mb-3 font-bold">{title}</h2>
            <dl className="flex flex-col gap-3 text-sm">
              {rows.map((row) => (
                <div key={row.feature}>
                  <dt className="nc-muted text-xs font-semibold uppercase">
                    {row.feature}
                  </dt>
                  <dd>{row[key]}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>

      <p className="nc-muted text-xs">
        These comparisons describe the teaching models in this module. Actual
        protocols have additional mechanisms and details.
      </p>
    </div>
  );
}
