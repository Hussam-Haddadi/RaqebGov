"use client";

import { useState } from "react";
import Link from "next/link";
import { useMonitoring } from "@/context/MonitoringContext";
import { getFactories, getFactoryStateFromSnapshot } from "@/lib/engine/monitoringEngine";

const TEMPLATES = [
  { id: "monthly-safety", name: "Monthly Safety Report", description: "Executive summary and KPIs for the past month" },
  { id: "incident-summary", name: "Incident Summary Report", description: "All incidents with severity and resolution status" },
  { id: "compliance-audit", name: "Compliance Audit Report", description: "Helmet and PPE compliance by zone and shift" },
  { id: "heat-fatigue", name: "Heat Stress & Fatigue Report", description: "Workforce health metrics and recommendations" },
];

export default function ReportsCenterPage() {
  const { nationalOverview, engineState } = useMonitoring();
  const factories = getFactories();
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [selectedFactoryId, setSelectedFactoryId] = useState<string>("");

  const factoryState = selectedFactoryId ? getFactoryStateFromSnapshot(engineState, selectedFactoryId) : null;
  const factory = factories.find((f) => f.id === selectedFactoryId);

  const showReport = selectedTemplate && selectedFactoryId && factory && factoryState;

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto">
      <header className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Reports Center</h1>
        <p className="text-slate-600 mt-1 text-sm sm:text-base">
          Generate professional reports by factory and template
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Report template</label>
            <ul className="space-y-1">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTemplate(t.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg border text-sm sm:text-sm transition-colors min-h-[44px] touch-manipulation ${
                    selectedTemplate === t.id
                      ? "border-blue-500 bg-blue-50 text-blue-900"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span className="font-medium">{t.name}</span>
                  <p className="text-slate-500 text-xs mt-0.5">{t.description}</p>
                </button>
              ))}
            </ul>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Factory</label>
            <select
              value={selectedFactoryId}
              onChange={(e) => setSelectedFactoryId(e.target.value)}
              className="w-full px-4 py-3 sm:py-2 border border-slate-300 rounded-lg bg-white text-base sm:text-sm touch-manipulation min-h-[44px]"
            >
              <option value="">Select factory</option>
              {factories.map((f) => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>
          {showReport && (
            <button
              type="button"
              className="w-full px-4 py-3 sm:py-2 bg-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-300 min-h-[44px] touch-manipulation"
              onClick={() => {}}
            >
              Download PDF
            </button>
          )}
        </div>

        <div className="lg:col-span-2">
          {!showReport ? (
            <div className="bg-white rounded-lg border border-slate-200 p-8 sm:p-12 text-center text-slate-500 text-sm sm:text-base">
              Select a report template and a factory to view the report.
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden overflow-x-auto">
              <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 bg-slate-50">
                <h2 className="font-semibold text-slate-900 text-sm sm:text-base">
                  {TEMPLATES.find((t) => t.id === selectedTemplate)?.name} — {factory?.name}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Generated {new Date().toLocaleDateString()}
                </p>
              </div>
              <div className="p-4 sm:p-6 space-y-4 sm:space-y-6 text-sm">
                <section>
                  <h3 className="font-semibold text-slate-900 mb-2">Executive summary</h3>
                  <p className="text-slate-700 leading-relaxed">
                    Operational status for {factory?.name} is currently {factoryState?.status ?? "—"}. 
                    National Safety Score stands at {nationalOverview.nationalSafetyScore}. 
                    This period shows {factoryState?.violationsToday ?? 0} violations and {factoryState?.activeAlerts ?? 0} active alerts. 
                    Helmet compliance is at {Math.round(factoryState?.helmetCompliance ?? 0)}% with an average acknowledge time of {factoryState?.avgAcknowledgeTimeMinutes ?? 0} minutes. 
                    Recommendations focus on sustaining compliance in high-traffic zones and reducing resolution times for critical incidents.
                  </p>
                </section>

                <section>
                  <h3 className="font-semibold text-slate-900 mb-2">KPI summary</h3>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-slate-600 border-b">
                        <th className="py-2 pr-4">Metric</th>
                        <th className="py-2">Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-slate-100"><td className="py-2 pr-4">Safety Score</td><td className="py-2">{factoryState?.safetyScore}</td></tr>
                      <tr className="border-b border-slate-100"><td className="py-2 pr-4">Helmet Compliance %</td><td className="py-2">{Math.round(factoryState?.helmetCompliance ?? 0)}%</td></tr>
                      <tr className="border-b border-slate-100"><td className="py-2 pr-4">PPE Compliance %</td><td className="py-2">{Math.round(factoryState?.ppeCompliance ?? 0)}%</td></tr>
                      <tr className="border-b border-slate-100"><td className="py-2 pr-4">Violations (today)</td><td className="py-2">{factoryState?.violationsToday}</td></tr>
                      <tr className="border-b border-slate-100"><td className="py-2 pr-4">Active Alerts</td><td className="py-2">{factoryState?.activeAlerts}</td></tr>
                      <tr className="border-b border-slate-100"><td className="py-2 pr-4">Avg Acknowledge (min)</td><td className="py-2">{factoryState?.avgAcknowledgeTimeMinutes}</td></tr>
                      <tr className="border-b border-slate-100"><td className="py-2 pr-4">Avg Resolve (min)</td><td className="py-2">{factoryState?.avgResolveTimeMinutes}</td></tr>
                    </tbody>
                  </table>
                </section>

                <section>
                  <h3 className="font-semibold text-slate-900 mb-2">Top incidents</h3>
                  {!factoryState?.incidents.length ? (
                    <p className="text-slate-500">No incidents in this period.</p>
                  ) : (
                    <ul className="space-y-1">
                      {factoryState.incidents.slice(0, 5).map((i) => (
                        <li key={i.id} className="text-slate-700">
                          {i.type} — {i.zone} — {i.status} — {new Date(i.createdAt).toLocaleString()}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section>
                  <h3 className="font-semibold text-slate-900 mb-2">Recommendations</h3>
                  <ul className="list-disc list-inside text-slate-700 space-y-1">
                    <li>Maintain helmet and PPE availability at all monitored zones.</li>
                    <li>Keep average acknowledge time under 2 minutes for critical alerts.</li>
                    <li>Review high-risk zones: {factoryState?.topHighRiskZones.join(", ") ?? "—"}.</li>
                    <li>Monitor heat stress and fatigue indicators during peak hours.</li>
                  </ul>
                </section>

                <section>
                  <h3 className="font-semibold text-slate-900 mb-2">Benchmarks</h3>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-slate-600 border-b">
                        <th className="py-2 pr-4">Benchmark</th>
                        <th className="py-2">Target</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-slate-100">
                        <td className="py-2 pr-4">Helmet compliance</td>
                        <td className="py-2">≥ 95%</td>
                        <td className="py-2">{(factoryState?.helmetCompliance ?? 0) >= 95 ? "Pass" : "Fail"}</td>
                      </tr>
                      <tr className="border-b border-slate-100">
                        <td className="py-2 pr-4">Max acknowledge time</td>
                        <td className="py-2">≤ 2 min</td>
                        <td className="py-2">{(factoryState?.avgAcknowledgeTimeMinutes ?? 0) <= 2 ? "Pass" : "Fail"}</td>
                      </tr>
                      <tr className="border-b border-slate-100">
                        <td className="py-2 pr-4">Max resolve time</td>
                        <td className="py-2">≤ 15 min</td>
                        <td className="py-2">{(factoryState?.avgResolveTimeMinutes ?? 0) <= 15 ? "Pass" : "Fail"}</td>
                      </tr>
                    </tbody>
                  </table>
                </section>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
