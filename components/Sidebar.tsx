"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "National Overview" },
  { href: "/factories", label: "Factories Directory" },
  { href: "/reports", label: "Reports Center" },
  { href: "/benchmarks", label: "Benchmarks & Regulations" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      {/* Mobile top bar */}
      <div className="fixed top-0 left-0 right-0 z-40 flex md:hidden h-14 items-center justify-between bg-[var(--navy)] px-4 text-white shadow">
        <span className="text-lg font-semibold tracking-tight">RaqebGov</span>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-700 hover:text-white touch-manipulation"
          aria-label="Open menu"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity md:hidden ${mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={closeMobile}
        aria-hidden
      />

      {/* Sidebar: drawer on mobile, normal on desktop */}
      <aside
        className={`app-sidebar fixed md:relative inset-y-0 left-0 z-50 w-64 min-h-screen bg-[var(--navy)] text-slate-200 flex flex-col shrink-0 print:hidden
          transform transition-transform duration-200 ease-out md:transform-none
          ${mobileOpen ? "translate-x-0 open-drawer" : "-translate-x-full md:translate-x-0"}
          pt-14 md:pt-0`}
      >
        <div className="flex h-14 md:hidden items-center justify-between border-b border-slate-700 px-4">
          <span className="text-sm font-medium text-slate-300">Menu</span>
          <button
            type="button"
            onClick={closeMobile}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-700 hover:text-white touch-manipulation"
            aria-label="Close menu"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-5 border-b border-slate-700 hidden md:block">
          <h1 className="text-lg font-semibold text-white tracking-tight">RaqebGov</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            National Occupational Safety &amp; Health Council
          </p>
        </div>
        <nav className="flex-1 overflow-y-auto p-3">
          <ul className="list-none space-y-0.5 m-0 p-0">
            {navItems.map(({ href, label }) => {
              const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={closeMobile}
                    className={`block px-3 py-3 rounded-md text-sm font-medium transition-colors min-h-[44px] flex items-center touch-manipulation ${
                      isActive
                        ? "bg-slate-700 text-white"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white active:bg-slate-800"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="p-3 border-t border-slate-700">
          <div className="flex items-center gap-2 px-3 py-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs text-slate-400">Monitoring active</span>
          </div>
        </div>
      </aside>
    </>
  );
}
