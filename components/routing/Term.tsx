"use client";

import type { ReactNode } from "react";
import { glossary, type GlossaryEntry } from "../../lib/routing/glossary";

export default function Term({
  k,
  children,
}: {
  k: string;
  children?: ReactNode;
}) {
  const entry: GlossaryEntry | undefined = glossary[k];
  if (!entry) return <>{children}</>;

  return (
    <span
      className="group relative inline-block cursor-help border-b border-dotted border-current"
      tabIndex={0}
    >
      {children ?? entry.term}
      <span
        role="tooltip"
        className="nc-card pointer-events-none invisible absolute left-0 top-full z-30 mt-1 w-64 max-w-[80vw] p-2 text-left text-xs font-normal leading-snug opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus:visible group-focus:opacity-100"
      >
        <strong className="nc-accent-text">{entry.term}: </strong>
        <span className="nc-text">{entry.meaning}</span>
      </span>
    </span>
  );
}
