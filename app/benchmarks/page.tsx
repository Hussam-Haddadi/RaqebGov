"use client";

import Link from "next/link";
import { useMonitoring } from "@/context/MonitoringContext";
import { getFactories, getFactoryStateFromSnapshot } from "@/lib/engine/monitoringEngine";

const BENCHMARKS = [
  { id: "helmet", name: "Helmet compliance", target: "≥ 95%", unit: "%" },
  { id: "ack", name: "Max acknowledge time", target: "≤ 2 minutes", unit: "min" },
  { id: "resolve", name: "Max resolve time", target: "≤ 15 minutes", unit: "min" },
];

export default function BenchmarksPage() {
  const { engineState } = useMonitoring();
  const factories = getFactories();

  function getValue(factoryId: string, benchmarkId: string): number | null {
    const fs = getFactoryStateFromSnapshot(engineState, factoryId);
    if (!fs) return null;
    if (benchmarkId === "helmet") return fs.helmetCompliance;
    if (benchmarkId === "ack") return fs.avgAcknowledgeTimeMinutes;
    if (benchmarkId === "resolve") return fs.avgResolveTimeMinutes;
    return null;
  }

  function passFail(factoryId: string, benchmarkId: string): "pass" | "fail" | null {
    const v = getValue(factoryId, benchmarkId);
    if (v === null) return null;
    if (benchmarkId === "helmet") return v >= 95 ? "pass" : "fail";
    if (benchmarkId === "ack") return v <= 2 ? "pass" : "fail";
    if (benchmarkId === "resolve") return v <= 15 ? "pass" : "fail";
    return null;
  }

  function formatValue(benchmarkId: string, v: number): string {
    if (benchmarkId === "helmet") return `${Math.round(v)}%`;
    return `${v} min`;
  }

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto">
      <header className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Benchmarks & Regulations</h1>
        <p className="text-slate-600 mt-1 text-sm sm:text-base">
          National targets and compliance status by factory
        </p>
      </header>

      <section className="bg-white rounded-lg border border-slate-200 p-4 sm:p-5 shadow-sm mb-4 sm:mb-6">
        <h2 className="text-base sm:text-lg font-semibold text-slate-900 mb-3">Benchmark targets</h2>
        <ul className="space-y-2 text-sm">
          <li className="flex items-center gap-2">
            <span className="font-medium text-slate-700">Helmet compliance target:</span>
            <span className="text-slate-600">95%</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="font-medium text-slate-700">Max acknowledge time:</span>
            <span className="text-slate-600">2 minutes</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="font-medium text-slate-700">Max resolve time:</span>
            <span className="text-slate-600">15 minutes</span>
          </li>
        </ul>
      </section>

      <section className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <h2 className="px-4 sm:px-5 py-3 sm:py-4 border-b border-slate-200 text-base sm:text-lg font-semibold text-slate-900">
          Factories vs benchmarks
        </h2>
        <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
          <table className="w-full text-sm min-w-[520px]">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-left">
                <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-medium">Factory</th>
                {BENCHMARKS.map((b) => (
                  <th key={b.id} className="px-3 sm:px-5 py-2.5 sm:py-3 font-medium">
                    {b.name}<br />
                    <span className="text-xs font-normal text-slate-500">{b.target}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {factories.map((f) => (
                <tr key={f.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-3 sm:px-5 py-2.5 sm:py-3">
                    <Link href={`/factory/${f.id}`} className="font-medium text-blue-600 hover:underline touch-manipulation">
                      {f.name}
                    </Link>
                  </td>
                  {BENCHMARKS.map((b) => {
                    const status = passFail(f.id, b.id);
                    const value = getValue(f.id, b.id);
                    return (
                      <td key={b.id} className="px-3 sm:px-5 py-2.5 sm:py-3">
                        {value !== null ? (
                          <span>
                            {formatValue(b.id, value)}{" "}
                            <span className={status === "pass" ? "text-green-600 font-medium" : "text-red-600 font-medium"}>
                              ({status === "pass" ? "Pass" : "Fail"})
                            </span>
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
