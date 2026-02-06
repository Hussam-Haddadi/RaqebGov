"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMonitoring } from "@/context/MonitoringContext";
import { getFactories, getFactoryStateFromSnapshot } from "@/lib/engine/monitoringEngine";
import StatusPill from "@/components/StatusPill";
import type { SiteStatus } from "@/lib/data/types";

const REGIONS = ["All", "Eastern Province", "Eastern Region", "Madinah Province", "Riyadh"];
const INDUSTRIES = ["All", "Oil & Gas", "Petrochemical", "Cement", "Power Generation", "Logistics", "Steel & Metals", "Construction"];

export default function FactoriesDirectoryPage() {
  const factories = getFactories();
  const { engineState } = useMonitoring();
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("All");
  const [industry, setIndustry] = useState("All");
  const [statusFilter, setStatusFilter] = useState<SiteStatus | "All">("All");

  const filtered = useMemo(() => {
    return factories.filter((f) => {
      const state = getFactoryStateFromSnapshot(engineState, f.id);
      const status = state?.status ?? "SAFE";
      const matchSearch =
        !search ||
        f.name.toLowerCase().includes(search.toLowerCase()) ||
        f.region.toLowerCase().includes(search.toLowerCase());
      const matchRegion = region === "All" || f.region === region;
      const matchIndustry = industry === "All" || f.industryType === industry;
      const matchStatus = statusFilter === "All" || status === statusFilter;
      return matchSearch && matchRegion && matchIndustry && matchStatus;
    });
  }, [factories, engineState, search, region, industry, statusFilter]);

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <header className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Factories Directory</h1>
        <p className="text-slate-600 mt-1 text-sm sm:text-base">
          Browse all monitored factories and sites
        </p>
      </header>

      <div className="flex flex-wrap gap-3 sm:gap-4 mb-4 sm:mb-6">
        <input
          type="search"
          placeholder="Search by name or region..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-0 sm:w-64 px-4 py-3 sm:py-2 border border-slate-300 rounded-lg text-base sm:text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 touch-manipulation"
        />
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="flex-1 min-w-0 sm:flex-none px-4 py-3 sm:py-2 border border-slate-300 rounded-lg text-base sm:text-sm bg-white touch-manipulation min-h-[44px]"
        >
          {REGIONS.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        <select
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          className="flex-1 min-w-0 sm:flex-none px-4 py-3 sm:py-2 border border-slate-300 rounded-lg text-base sm:text-sm bg-white touch-manipulation min-h-[44px]"
        >
          {INDUSTRIES.map((i) => (
            <option key={i} value={i}>{i}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as SiteStatus | "All")}
          className="flex-1 min-w-0 sm:flex-none px-4 py-3 sm:py-2 border border-slate-300 rounded-lg text-base sm:text-sm bg-white touch-manipulation min-h-[44px]"
        >
          <option value="All">All statuses</option>
          <option value="SAFE">SAFE</option>
          <option value="WATCH">WATCH</option>
          <option value="ALERT">ALERT</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((factory) => {
          const fs = getFactoryStateFromSnapshot(engineState, factory.id);
          const safetyScore = fs?.safetyScore ?? 0;
          const helmetCompliance = fs?.helmetCompliance ?? factory.baselineHelmetCompliance;
          const activeAlerts = fs?.activeAlerts ?? 0;
          const status = fs?.status ?? "SAFE";
          return (
            <Link
              key={factory.id}
              href={`/factory/${factory.id}`}
              className="block bg-white rounded-lg border border-slate-200 p-4 sm:p-5 shadow-sm hover:border-blue-300 hover:shadow-md transition-all active:bg-slate-50 touch-manipulation min-h-[44px]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-slate-900">{factory.name}</h3>
                  <p className="text-sm text-slate-500">{factory.region} · {factory.industryType}</p>
                </div>
                <StatusPill status={status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-4 text-sm">
                <span className="text-slate-600">Score: <strong>{safetyScore}</strong></span>
                <span className="text-slate-600">Helmet: <strong>{Math.round(helmetCompliance)}%</strong></span>
                <span className="text-slate-600">Alerts: <strong>{activeAlerts}</strong></span>
              </div>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="text-slate-500 text-center py-8">No factories match the current filters.</p>
      )}
    </div>
  );
}
