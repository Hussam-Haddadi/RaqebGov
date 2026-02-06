"use client";

import type { SiteStatus } from "@/lib/data/types";

const styles: Record<SiteStatus, string> = {
  SAFE: "bg-green-100 text-green-800 border-green-200",
  WATCH: "bg-amber-100 text-amber-800 border-amber-200",
  ALERT: "bg-red-100 text-red-800 border-red-200",
};

export default function StatusPill({ status }: { status: SiteStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}
    >
      {status}
    </span>
  );
}
