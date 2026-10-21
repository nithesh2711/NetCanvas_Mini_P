
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "./Icons";
import ThemeToggle from "./ThemeToggle";
import { modules } from "../lib/modules";

function Brand() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 nc-focus rounded-lg"
    >
      <Image
        src="/netcanvas-light.jpg"
        alt="NetCanvas logo"
        width={66}
        height={44}
        priority
        className="nc-show-light h-11 w-auto rounded-lg object-contain"
      />
      <Image
        src="/netcanvas-dark.jpg"
        alt="NetCanvas logo"
        width={66}
        height={44}
        priority
        className="nc-show-dark h-11 w-auto rounded-lg object-contain"
      />

      <span className="text-lg font-bold tracking-tight nc-text">
        Net<span className="nc-accent-text">Canvas</span>
      </span>
    </Link>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  const items = [
    { name: "Home", href: "/", icon: "dashboard" as const },
    ...modules.map((m) => ({
      name: m.name,
      href: m.href,
      icon: m.icon,
    })),
  ];

  return (
    <nav aria-label="Main navigation" className="flex flex-col gap-1">
      {items.map((item) => {
        const active =
          item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            data-active={active}
            aria-current={active ? "page" : undefined}
            className="nc-nav-link"
          >
            <Icon name={item.icon} />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="min-h-screen nc-bg">
      {/* Desktop sidebar */}
      <aside className="nc-surface nc-border fixed inset-y-0 left-0 z-30 hidden w-64 flex-col gap-6 border-r p-4 lg:flex">
        <div className="px-1 pt-1">
          <Brand />
        </div>

        <NavLinks />

        <p className="nc-muted mt-auto px-1 text-xs">
          Interactive networking lab
        </p>
      </aside>

      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile navigation drawer */}
      <aside
        className={`nc-surface nc-border fixed inset-y-0 left-0 z-50 flex w-72 flex-col gap-6 border-r p-4 transition-transform duration-200 lg:hidden ${open ? "translate-x-0" : "invisible -translate-x-full"
          }`}
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between px-1 pt-1">
          <Brand />

          <button
            type="button"
            className="nc-icon-btn"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <Icon name="close" />
          </button>
        </div>

        <NavLinks onNavigate={() => setOpen(false)} />
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        <header className="nc-border sticky top-0 z-20 flex h-16 items-center justify-between border-b px-4 backdrop-blur sm:px-6 lg:px-8 [background-color:color-mix(in_srgb,var(--nc-bg)_85%,transparent)]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="nc-icon-btn lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Icon name="menu" />
            </button>

            <span className="nc-text text-sm font-semibold lg:hidden">
              NetCanvas
            </span>

            <span className="nc-muted hidden text-sm lg:block">
              Learn networking by building and breaking things
            </span>
          </div>

          <ThemeToggle />
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
