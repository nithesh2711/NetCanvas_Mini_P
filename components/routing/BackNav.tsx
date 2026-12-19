import Link from "next/link";

export default function BackNav() {
  return (
    <nav aria-label="Routing page navigation" className="flex flex-wrap gap-3">
      <Link href="/" className="nc-muted text-sm hover:underline">
        ← Back to Home
      </Link>
      <Link
        href="/routing-algorithms"
        className="nc-muted text-sm hover:underline"
      >
        ← Back to All Routing Algorithms
      </Link>
    </nav>
  );
}
