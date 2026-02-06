"use client";

import { useMonitoring } from "@/context/MonitoringContext";
import KpiCard from "@/components/KpiCard";
import Link from "next/link";

function TrendSparkline({ data }: { data: number[] }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end gap-0.5 h-8">
      {data.map((v, i) => (
        <div
          key={i}
          className="w-2 bg-slate-300 rounded-t flex-shrink-0"
          style={{ height: `${Math.max(4, (v / max) * 100)}%` }}
          title={`Day ${i + 1}: ${v}`}
        />
      ))}
    </div>
  );
}

export default function NationalOverviewPage() {
  const { nationalOverview } = useMonitoring();
  const {
    nationalSafetyScore,
    activeAlerts,
    violationsToday,
    highRiskSitesCount,
    healthWarningsCount,
    factoryRankings,
    trendViolations,
    trendCompliance,
  } = nationalOverview;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <header className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">National Overview</h1>
        <p className="text-slate-600 mt-1 text-sm sm:text-base">
          Current operational status and safety performance across all monitored sites
        </p>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <KpiCard title="National Safety Score" value={nationalSafetyScore} subtitle="0–100 composite" />
        <KpiCard title="Active Alerts" value={activeAlerts} subtitle="Across all sites" />
        <KpiCard title="Violations Today" value={violationsToday} subtitle="Cumulative" />
        <KpiCard title="High-Risk Sites" value={highRiskSitesCount} subtitle="Require attention" />
        <KpiCard title="Health Warnings" value={healthWarningsCount} subtitle="Workforce monitoring" />
      </section>

      <section className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden mb-6 sm:mb-8">
        <h2 className="px-4 sm:px-5 py-3 sm:py-4 border-b border-slate-200 text-base sm:text-lg font-semibold text-slate-900">
          Factories ranking
        </h2>
        <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
          <table className="w-full text-sm min-w-[600px]">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-left">
                <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-medium">Factory</th>
                <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-medium">Score</th>
                <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-medium">Helmet %</th>
                <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-medium">Alerts</th>
                <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-medium">Last Incident</th>
              </tr>
            </thead>
            <tbody>
              {factoryRankings.map((row) => (
                <tr key={row.factoryId} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-3 sm:px-5 py-2.5 sm:py-3">
                    <Link
                      href={`/factory/${row.factoryId}`}
                      className="font-medium text-blue-600 hover:underline"
                    >
                      {row.factoryName}
                    </Link>
                  </td>
                  <td className="px-3 sm:px-5 py-2.5 sm:py-3">{row.safetyScore}</td>
                  <td className="px-3 sm:px-5 py-2.5 sm:py-3">{row.helmetCompliance}%</td>
                  <td className="px-3 sm:px-5 py-2.5 sm:py-3">{row.activeAlerts}</td>
                  <td className="px-3 sm:px-5 py-2.5 sm:py-3 text-slate-500 text-xs sm:text-sm">{row.lastIncidentTime ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-3">7-day violations trend</h3>
          <TrendSparkline data={trendViolations} />
          <p className="text-xs text-slate-500 mt-2">Daily violation count across all sites</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-3">7-day compliance trend</h3>
          <TrendSparkline data={trendCompliance} />
          <p className="text-xs text-slate-500 mt-2">Average helmet compliance %</p>
        </div>
      </section>
    </div>
  );
}
