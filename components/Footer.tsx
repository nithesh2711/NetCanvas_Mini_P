"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};
const getCurrentYear = () => new Date().getFullYear();
const getServerYear = () => 2026;

export default function Footer() {
  const year = useSyncExternalStore(emptySubscribe, getCurrentYear, getServerYear);

  return (
    <footer className="nc-footer mt-16 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          {/* Brand */}
          <div className="max-w-xs">
            <p className="text-base font-bold nc-text">
              Net<span className="nc-accent-text">Canvas</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              An interactive computer networking lab for students. Learn
              networking concepts through simulations, experiments, and
              hands-on practice.
            </p>
          </div>

          {/* Links */}
          <nav aria-label="Footer navigation" className="flex gap-12">
            <div>
              <p className="text-sm font-semibold nc-text">Navigate</p>
              <ul className="mt-3 flex flex-col gap-2">
                <li>
                  <Link
                    href="/"
                    className="text-sm hover:text-[var(--nc-accent)] transition-colors"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    href="#labs"
                    className="text-sm hover:text-[var(--nc-accent)] transition-colors"
                  >
                    Labs
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold nc-text">Modules</p>
              <ul className="mt-3 flex flex-col gap-2">
                <li>
                  <Link
                    href="/packet-simulator"
                    className="text-sm hover:text-[var(--nc-accent)] transition-colors"
                  >
                    Packet Simulator
                  </Link>
                </li>
                <li>
                  <Link
                    href="/ip-subnetting"
                    className="text-sm hover:text-[var(--nc-accent)] transition-colors"
                  >
                    IP Subnetting
                  </Link>
                </li>
                <li>
                  <Link
                    href="/osi-model"
                    className="text-sm hover:text-[var(--nc-accent)] transition-colors"
                  >
                    OSI Model
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        {/* Divider + copyright */}
        <div
          className="mt-8 border-t pt-6 text-center text-xs"
          style={{ borderColor: "var(--nc-border)" }}
        >
          <p>© {year} NetCanvas. Built for learning.</p>
        </div>
      </div>
    </footer>
  );
}
