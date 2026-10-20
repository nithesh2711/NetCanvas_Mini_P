import Link from "next/link";
import Icon from "./Icons";
import { modules } from "../lib/modules";

export default function ModulePlaceholder({ href }: { href: string }) {
  const mod = modules.find((m) => m.href === href);
  if (!mod) return null;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/" className="nc-muted text-sm hover:underline">
          ← Back to dashboard
        </Link>
        <h1 className="nc-text mt-3 text-3xl font-bold tracking-tight">
          {mod.name}
        </h1>
        <p className="nc-muted mt-2 max-w-2xl">{mod.description}</p>
      </div>

      <div className="nc-card flex flex-col items-center gap-3 p-10 text-center">
        <span className="nc-accent-soft flex h-14 w-14 items-center justify-center rounded-2xl">
          <Icon name={mod.icon} className="h-7 w-7" />
        </span>
        <h2 className="nc-text text-lg font-semibold">Coming soon</h2>
        <p className="nc-muted max-w-md text-sm">
          This module&apos;s interactive tools are the next thing we&apos;ll build.
        </p>
      </div>
    </div>
  );
}