export default function LearningSummary({
  done,
  title,
  status,
  ok,
  points,
}: {
  done: boolean;
  title: string;
  status: string;
  ok: boolean;
  points: string[];
}) {
  if (!done) {
    return (
      <p className="nc-muted nc-card p-4 text-sm" aria-live="polite">
        Reach the final simulation step to see the summary.
      </p>
    );
  }
  return (
    <section
      className="nc-card flex flex-col gap-3 p-4"
      style={{ borderColor: ok ? "#16a34a" : "#dc2626" }}
      aria-live="polite"
      aria-label="Learning summary"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="rounded-full px-3 py-1 text-xs font-bold text-white"
          style={{ backgroundColor: ok ? "#16a34a" : "#dc2626" }}
        >
          {ok ? "Simulation complete" : "Simulation did not converge"}
        </span>
        <h2 className="font-bold">{title}</h2>
      </div>
      <p className="text-sm font-semibold">{status}</p>
      <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">
        {points.map((point, index) => (
          <li key={index}>{point}</li>
        ))}
      </ul>
    </section>
  );
}
