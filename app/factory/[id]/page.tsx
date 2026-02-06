"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getFactory } from "@/lib/engine/monitoringEngine";
import { useMonitoring } from "@/context/MonitoringContext";
import { getFactoryReport } from "@/lib/reports/factoryReport";
import type { ReportStatus, ZoneRiskLevel } from "@/lib/reports/factoryReport";

function StatusCallout({ status }: { status: ReportStatus }) {
  const styles =
    status === "Good"
      ? "bg-green-50 border-green-200 text-green-800"
      : status === "Watch"
      ? "bg-amber-50 border-amber-200 text-amber-800"
      : "bg-red-50 border-red-200 text-red-800";
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded border text-sm font-medium ${styles}`}>
      {status}
    </span>
  );
}

function ZoneRiskBadge({ level }: { level: ZoneRiskLevel }) {
  const styles =
    level === "High" ? "bg-red-100 text-red-800" : level === "Medium" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-700";
  return <span className={`text-xs px-2 py-0.5 rounded ${styles}`}>{level}</span>;
}

export default function FactoryReportPage() {
  const params = useParams();
  const id = params?.id as string;
  const [mounted, setMounted] = useState(false);
  const { engineState } = useMonitoring();

  useEffect(() => setMounted(true), []);

  const factory = getFactory(id);
  const report = mounted ? getFactoryReport(id, factory, engineState) : null;

  if (!mounted) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-1/3" />
          <div className="h-4 bg-slate-100 rounded w-2/3" />
          <div className="h-32 bg-slate-100 rounded" />
        </div>
        <p className="text-sm text-slate-500 mt-4">Loading report…</p>
      </div>
    );
  }

  if (!factory) {
    return (
      <div className="p-6">
        <p className="text-slate-600">Factory not found.</p>
        <Link href="/factories" className="text-blue-600 hover:underline mt-2 inline-block">
          Back to directory
        </Link>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="p-6">
        <p className="text-slate-600">Report data is being prepared.</p>
        <Link href="/factories" className="text-blue-600 hover:underline mt-2 inline-block">
          Back to directory
        </Link>
      </div>
    );
  }

  const reportDate = new Date(report.reportGeneratedAt).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="report-view bg-slate-50 min-h-screen">
      <div className="p-4 sm:p-6 max-w-5xl mx-auto print:max-w-none print:p-4">
        {/* Report header and controls */}
        <header className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:flex-wrap sm:items-start sm:justify-between gap-4 print:mb-6">
          <div className="min-w-0">
            <Link href="/factories" className="text-sm text-blue-600 hover:underline mb-2 inline-block print:no-underline print:text-slate-700 touch-manipulation">
              ← Factories Directory
            </Link>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 break-words">{factory.name}</h1>
            <p className="text-slate-600 mt-1 text-sm sm:text-base">
              {factory.region} · {factory.industryType}
            </p>
            <p className="text-sm text-slate-500 mt-1">Regulatory report · {reportDate}</p>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-3 sm:py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 min-h-[44px] touch-manipulation"
            >
              Print view
            </button>
            <button
              type="button"
              className="px-4 py-3 sm:py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 min-h-[44px] touch-manipulation"
            >
              Export PDF
            </button>
            <button
              type="button"
              className="px-4 py-3 sm:py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 min-h-[44px] touch-manipulation"
            >
              Share report link
            </button>
          </div>
        </header>

        {/* 1) Executive Summary */}
        <section className="mb-6 sm:mb-8">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-3 sm:mb-4">
            Executive Summary
          </h2>
          <div className="bg-white rounded-lg border border-slate-200 p-4 sm:p-5 shadow-sm">
            <p className="text-slate-700 leading-relaxed">
              Overall safety status for this site: <StatusCallout status={report.overallStatus} />.
              {report.keyDrivers.map((d, i) => (
                <span key={i}> {d}</span>
              ))}{" "}
              Recommended focus areas: {report.focusAreas.join("; ")}.
            </p>
          </div>
        </section>

        {/* 2) Regulatory KPI Cards */}
        <section className="mb-6 sm:mb-8">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-3 sm:mb-4">
            Regulatory KPIs (this month)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3 sm:gap-4">
            <KpiCard title="Helmet Compliance" value={`${report.helmetComplianceMonth}%`} />
            <KpiCard title="PPE Compliance" value={`${report.ppeComplianceMonth}%`} />
            <KpiCard title="Total Violations" value={String(report.totalViolationsMonth)} />
            <KpiCard title="High Severity Incidents" value={String(report.highSeverityIncidentsMonth)} />
            <KpiCard title="Avg Response Time" value={`${report.avgResponseTimeMinutes} min`} />
            <KpiCard title="Avg Resolution Time" value={`${report.avgResolutionTimeMinutes} min`} />
            <KpiCard title="Inspection Readiness" value={`${report.inspectionReadinessScore}`} />
          </div>
        </section>

        {/* 3) Incident Breakdown by Category */}
        <section className="mb-6 sm:mb-8">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-3 sm:mb-4">
            Incident Breakdown (by category, this month)
          </h2>
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden overflow-x-auto shadow-sm -webkit-overflow-scrolling-touch">
            <table className="w-full text-sm min-w-[280px]">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-left">
                  <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-medium">Category</th>
                  <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-medium">Count</th>
                  <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-medium">Trend vs last month</th>
                </tr>
              </thead>
              <tbody>
                {report.incidentBreakdown.map((row) => (
                  <tr key={row.category} className="border-t border-slate-100">
                    <td className="px-3 sm:px-5 py-2.5 sm:py-3 text-slate-900">{row.category}</td>
                    <td className="px-3 sm:px-5 py-2.5 sm:py-3">{row.count}</td>
                    <td className="px-3 sm:px-5 py-2.5 sm:py-3">
                      {row.trendPct > 0 ? "↑" : row.trendPct < 0 ? "↓" : "—"} {row.trendPct !== 0 ? `${Math.abs(row.trendPct)}%` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 4) Risk Heatmap by Zones */}
        <section className="mb-6 sm:mb-8">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-3 sm:mb-4">
            Risk by Zone (aggregated)
          </h2>
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-left">
                  <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-medium">Zone</th>
                  <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-medium">Risk level</th>
                </tr>
              </thead>
              <tbody>
                {report.zoneRisk.map((row) => (
                  <tr key={row.zoneName} className="border-t border-slate-100">
                    <td className="px-3 sm:px-5 py-2.5 sm:py-3 text-slate-900">{row.zoneName}</td>
                    <td className="px-3 sm:px-5 py-2.5 sm:py-3">
                      <ZoneRiskBadge level={row.level} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 5) Workforce Health (aggregated only) */}
        <section className="mb-6 sm:mb-8">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-3 sm:mb-4">
            Workforce Health (aggregated)
          </h2>
          <div className="bg-white rounded-lg border border-slate-200 p-4 sm:p-5 shadow-sm">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-4">
              <div>
                <p className="text-sm text-slate-500">Workers monitored</p>
                <p className="text-lg font-semibold text-slate-900">{report.workersMonitored}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Heat stress warnings (month)</p>
                <p className="text-lg font-semibold text-slate-900">{report.heatStressWarningsMonth}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Fatigue warnings (month)</p>
                <p className="text-lg font-semibold text-slate-900">{report.fatigueWarningsMonth}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Health risk index</p>
                <p className="text-lg font-semibold text-slate-900">{report.healthRiskIndex}</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 border-t border-slate-100 pt-3">
              Aggregated health indicators based on wearable signals. No personal identifiers.
            </p>
          </div>
        </section>

        {/* 6) Compliance to Benchmarks */}
        <section className="mb-6 sm:mb-8">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-3 sm:mb-4">
            Compliance to Benchmarks
          </h2>
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden overflow-x-auto shadow-sm -webkit-overflow-scrolling-touch">
            <table className="w-full text-sm min-w-[300px]">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-left">
                  <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-medium">Benchmark</th>
                  <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-medium">Target</th>
                  <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-medium">Value</th>
                  <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {report.complianceBenchmarks.map((row) => (
                  <tr key={row.name} className="border-t border-slate-100">
                    <td className="px-3 sm:px-5 py-2.5 sm:py-3 text-slate-900">{row.name}</td>
                    <td className="px-3 sm:px-5 py-2.5 sm:py-3 text-slate-600">{row.target}</td>
                    <td className="px-3 sm:px-5 py-2.5 sm:py-3">{row.value}</td>
                    <td className="px-3 sm:px-5 py-2.5 sm:py-3">
                      {row.pass ? (
                        <span className="text-green-600 font-medium">Meets</span>
                      ) : (
                        <span className="text-amber-600 font-medium">Needs Improvement</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 7) 7-Day / 30-Day Trends */}
        <section className="mb-6 sm:mb-8">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-3 sm:mb-4">
            Trends (7-day and 30-day)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <TrendChart title="Violations (7-day)" data={report.trendViolations7} />
            <TrendChart title="Compliance % (7-day)" data={report.trendCompliance7} />
            <TrendChart title="High severity (7-day)" data={report.trendHighSeverity7} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mt-4 sm:mt-6">
            <TrendChart title="Violations (30-day)" data={report.trendViolations30} />
            <TrendChart title="Compliance % (30-day)" data={report.trendCompliance30} />
          </div>
        </section>

        {/* 8) Recommendations */}
        <section className="mb-6 sm:mb-8">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-3 sm:mb-4">
            Recommendations (action plan)
          </h2>
          <div className="bg-white rounded-lg border border-slate-200 p-4 sm:p-5 shadow-sm">
            <ul className="list-disc list-inside space-y-2 text-slate-700 text-sm sm:text-base">
              {report.recommendations.map((rec, i) => (
                <li key={i}>{rec}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* 9) Export / Report controls (print: hidden; shown in header) */}
        <footer className="text-sm text-slate-500 border-t border-slate-200 pt-4 print:pt-2">
          Report generated {new Date(report.reportGeneratedAt).toLocaleString()}. RaqebGov — National Occupational Safety &amp; Health Council.
        </footer>
      </div>
    </div>
  );
}

function KpiCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-3 sm:p-4 shadow-sm">
      <p className="text-xs sm:text-sm font-medium text-slate-500 truncate">{title}</p>
      <p className="text-lg sm:text-xl font-semibold text-slate-900 mt-0.5 sm:mt-1 truncate">{value}</p>
    </div>
  );
}

function TrendChart({ title, data }: { title: string; data: number[] }) {
  const max = Math.max(...data, 1);
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm">
      <h3 className="text-sm font-medium text-slate-900 mb-3">{title}</h3>
      <div className="flex items-end gap-1 h-24">
        {data.map((v, i) => (
          <div
            key={i}
            className="flex-1 min-w-0 bg-slate-200 rounded-t"
            style={{ height: `${Math.max(2, (v / max) * 100)}%` }}
            title={`${v}`}
          />
        ))}
      </div>
      <div className="flex justify-between text-xs text-slate-500 mt-1">
        <span>Period start</span>
        <span>Latest</span>
      </div>
    </div>
  );
}
