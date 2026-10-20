import Link from "next/link";
import Icon from "../components/Icons";
import { modules } from "../lib/modules";

const stats = [
  { label: "Learning modules", value: String(modules.length) },
  { label: "OSI layers covered", value: "7" },
  { label: "Quizzes completed", value: "0" },
];

const roadmap = [
  "Packet Simulator: animated hop-by-hop delivery",
  "IP Subnetting: CIDR and VLSM solver",
  "Routing Algorithms: Dijkstra and Bellman-Ford visualizer",
  "Practice Quizzes: scored quizzes with explanations",
];

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      {/* Hero */}
      <section className="nc-card relative overflow-hidden p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-60 blur-3xl"
          style={{ backgroundColor: "var(--nc-accent-soft)" }}
          aria-hidden="true"
        />
        <div className="relative max-w-2xl">
          <span className="nc-accent-soft inline-block rounded-full px-3 py-1 text-xs font-semibold">
            Welcome to Netcanvas
          </span>
          <h1 className="nc-text mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Your interactive computer networking lab
          </h1>
          <p className="nc-muted mt-3 text-base leading-relaxed">
            Simulate packets, crack subnetting, visualize routing algorithms,
            and test yourself, all in one place. Pick a module to get started.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/packet-simulator" className="nc-btn">
              Start with the Packet Simulator
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
            <Link
              href="/practice-quizzes"
              className="nc-icon-btn !w-auto px-4 text-sm font-semibold"
            >
              Take a quiz
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section
        aria-label="Overview"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        {stats.map((s) => (
          <div key={s.label} className="nc-card p-5">
            <p className="nc-muted text-sm">{s.label}</p>
            <p className="nc-accent-text mt-1 text-3xl font-bold">{s.value}</p>
          </div>
        ))}
      </section>

      {/* Modules */}
      <section aria-labelledby="modules-heading">
        <h2
          id="modules-heading"
          className="nc-text mb-4 text-xl font-semibold tracking-tight"
        >
          Learning modules
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {modules.map((m) => (
            <Link key={m.href} href={m.href} className="nc-card group flex flex-col p-5">
              <span className="nc-accent-soft flex h-11 w-11 items-center justify-center rounded-xl">
                <Icon name={m.icon} className="h-6 w-6" />
              </span>
              <h3 className="nc-text mt-4 text-lg font-semibold">{m.name}</h3>
              <p className="nc-muted mt-1.5 flex-1 text-sm leading-relaxed">
                {m.description}
              </p>
              <span className="nc-accent-text mt-4 inline-flex items-center gap-1.5 text-sm font-semibold">
                Open module
                <Icon
                  name="arrow"
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Roadmap */}
      <section className="nc-card p-6">
        <h2 className="nc-text text-xl font-semibold tracking-tight">
          Coming next
        </h2>
        <p className="nc-muted mt-1 text-sm">
          The dashboard is ready. These tools will be added module by module.
        </p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {roadmap.map((item) => (
            <li
              key={item}
              className="nc-surface-2 nc-text flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm"
            >
              <span
                className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: "var(--nc-accent)" }}
                aria-hidden="true"
              />
              {item}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}