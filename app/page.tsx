import Link from "next/link";
import Icon from "../components/Icons";
import Footer from "../components/Footer";
import NetworkIllustration from "../components/NetworkIllustration";
import { modules } from "../lib/modules";

/* ── Feature highlights data ── */
const features = [
  {
    icon: "sparkle" as const,
    title: "Interactive Simulations",
    description:
      "Learn networking concepts by interacting with visual network models and observing how data flows in real time.",
  },
  {
    icon: "hands" as const,
    title: "Hands-on Practice",
    description:
      "Experiment with network configurations, adjust parameters, and observe outcomes directly in the browser.",
  },
  {
    icon: "lightbulb" as const,
    title: "Instant Feedback",
    description:
      "Understand mistakes through clear validation messages and helpful hints that guide you toward correct solutions.",
  },
  {
    icon: "beaker" as const,
    title: "Learn by Doing",
    description:
      "Move from theoretical concepts to practical exercises designed to build real understanding of networking.",
  },
];

/* ── How it works steps ── */
const steps = [
  {
    number: "1",
    icon: "search" as const,
    title: "Choose a Lab",
    description:
      "Select a networking concept you want to understand — from packet delivery to subnetting.",
  },
  {
    number: "2",
    icon: "play" as const,
    title: "Experiment",
    description:
      "Interact with devices, packets, layers, or network configurations in a visual environment.",
  },
  {
    number: "3",
    icon: "check-circle" as const,
    title: "Check Your Understanding",
    description:
      "Review feedback, identify mistakes, and strengthen your knowledge of networking concepts.",
  },
];

/* ── Learning benefits ── */
const benefits = [
  {
    icon: "globe-alt" as const,
    title: "Visual Understanding",
    description:
      "See how networks work through diagrams, animations, and interactive visualizations.",
  },
  {
    icon: "target" as const,
    title: "Practical Experimentation",
    description:
      "Build intuition by changing configurations and watching how the network responds.",
  },
  {
    icon: "users" as const,
    title: "Beginner-Friendly",
    description:
      "Designed for students with clear explanations and a gentle learning curve.",
  },
  {
    icon: "graduation" as const,
    title: "Exam Preparation",
    description:
      "Practice concepts commonly tested in networking lab exams and technical interviews.",
  },
];

/* ── Module status: check if page has placeholder (coming soon) ── */
function getModuleNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}

export default function HomePage() {
  return (
    <div className="flex flex-col gap-16 sm:gap-20">
      {/* ═══════════════════════════════════════════
          A. HERO SECTION
      ═══════════════════════════════════════════ */}
      <section className="relative overflow-hidden rounded-2xl nc-card p-6 sm:p-10">
        {/* Background glow */}
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full opacity-40 blur-3xl"
          style={{ backgroundColor: "var(--nc-accent)" }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-20 bottom-0 h-56 w-56 rounded-full opacity-20 blur-3xl"
          style={{ backgroundColor: "var(--nc-gradient-to)" }}
          aria-hidden="true"
        />

        <div className="relative flex flex-col-reverse items-center gap-8 lg:flex-row lg:gap-12">
          {/* Text content */}
          <div className="flex-1 text-center lg:text-left">
            <span className="nc-accent-soft inline-block rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase">
              Interactive Networking Lab
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl nc-text leading-tight">
              Learn Networking.{" "}
              <span className="nc-gradient-text">Build Connections.</span>
            </h1>

            <p className="nc-muted mt-4 text-base leading-relaxed sm:text-lg max-w-xl mx-auto lg:mx-0">
              Explore computer networks through interactive simulations, visual
              experiments, and hands-on labs designed to turn complex concepts
              into practical understanding.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link href="#labs" className="nc-btn text-base px-6 py-3">
                <Icon name="rocket" className="h-4 w-4" />
                Explore Labs
              </Link>
              <Link
                href="/packet-simulator"
                className="nc-btn-outline text-base px-6 py-3"
              >
                Start Learning
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Network illustration */}
          <div className="w-full max-w-xs sm:max-w-sm lg:max-w-md flex-shrink-0">
            <NetworkIllustration className="w-full" />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          B. FEATURE HIGHLIGHTS
      ═══════════════════════════════════════════ */}
      <section aria-labelledby="features-heading">
        <div className="text-center">
          <h2 id="features-heading" className="nc-section-title">
            Why NetCanvas?
          </h2>
          <p className="nc-section-subtitle mx-auto mt-3">
            A hands-on learning environment built specifically for computer
            networking students.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="nc-card p-6 flex flex-col gap-4 group"
            >
              <span className="nc-feature-icon group-hover:scale-110">
                <Icon name={f.icon} className="h-5 w-5" />
              </span>
              <h3 className="nc-text text-base font-semibold">{f.title}</h3>
              <p className="nc-muted text-sm leading-relaxed flex-1">
                {f.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          C. NETWORKING MODULES / LABS
      ═══════════════════════════════════════════ */}
      <section id="labs" aria-labelledby="labs-heading" className="scroll-mt-20">
        <div className="text-center">
          <h2 id="labs-heading" className="nc-section-title">
            Explore Networking Labs
          </h2>
          <p className="nc-section-subtitle mx-auto mt-3">
            Choose a topic and learn through interactive experiments.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {modules.map((m, index) => (
            <Link
              key={m.href}
              href={m.href}
              className="nc-card group flex flex-col p-6"
            >
              <div className="flex items-start justify-between">
                <span className="nc-feature-icon group-hover:scale-110">
                  <Icon name={m.icon} className="h-5 w-5" />
                </span>
                <span className="nc-muted text-xs font-medium tracking-wider uppercase">
                  Module {getModuleNumber(index)}
                </span>
              </div>

              <h3 className="nc-text mt-4 text-lg font-semibold">
                {m.name}
              </h3>
              <p className="nc-muted mt-2 flex-1 text-sm leading-relaxed">
                {m.description}
              </p>

              <span className="nc-accent-text mt-5 inline-flex items-center gap-1.5 text-sm font-semibold">
                Open Lab
                <Icon
                  name="arrow"
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          D. HOW IT WORKS
      ═══════════════════════════════════════════ */}
      <section aria-labelledby="how-heading">
        <div className="text-center">
          <h2 id="how-heading" className="nc-section-title">
            How It Works
          </h2>
          <p className="nc-section-subtitle mx-auto mt-3">
            Three simple steps from curiosity to understanding.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {steps.map((s) => (
            <div key={s.number} className="nc-card p-6 text-center flex flex-col items-center gap-4">
              <span className="nc-step-number">{s.number}</span>
              <div className="nc-feature-icon">
                <Icon name={s.icon} className="h-5 w-5" />
              </div>
              <h3 className="nc-text text-base font-semibold">{s.title}</h3>
              <p className="nc-muted text-sm leading-relaxed">
                {s.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          E. LEARNING BENEFITS
      ═══════════════════════════════════════════ */}
      <section aria-labelledby="benefits-heading">
        <div className="text-center">
          <h2 id="benefits-heading" className="nc-section-title">
            Built for Students
          </h2>
          <p className="nc-section-subtitle mx-auto mt-3">
            NetCanvas helps you build practical networking knowledge, whether
            you&apos;re just getting started or preparing for your next exam.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {benefits.map((b) => (
            <div
              key={b.title}
              className="nc-card p-6 flex flex-col items-center text-center gap-3"
            >
              <span className="nc-feature-icon">
                <Icon name={b.icon} className="h-5 w-5" />
              </span>
              <h3 className="nc-text text-base font-semibold">{b.title}</h3>
              <p className="nc-muted text-sm leading-relaxed">
                {b.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          F. CALL TO ACTION
      ═══════════════════════════════════════════ */}
      <section
        aria-labelledby="cta-heading"
        className="nc-card relative overflow-hidden p-8 sm:p-12 text-center"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            background:
              "radial-gradient(ellipse at center, var(--nc-accent), transparent 70%)",
          }}
          aria-hidden="true"
        />
        <div className="relative">
          <h2
            id="cta-heading"
            className="text-2xl font-bold tracking-tight sm:text-3xl nc-text"
          >
            Ready to Explore Computer Networks?
          </h2>
          <p className="nc-muted mt-3 text-base leading-relaxed max-w-lg mx-auto">
            Start with a concept, experiment with it, and build your networking
            knowledge one lab at a time.
          </p>
          <div className="mt-8">
            <Link href="#labs" className="nc-btn text-base px-8 py-3">
              <Icon name="rocket" className="h-4 w-4" />
              Explore All Labs
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          G. FOOTER
      ═══════════════════════════════════════════ */}
      <Footer />
    </div>
  );
}