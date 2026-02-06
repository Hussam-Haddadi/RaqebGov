import type { Factory, FactoryState } from "@/lib/data/types";
import type { EngineState, EngineStateSnapshot } from "@/lib/engine/monitoringEngine";
import { getFactoryStateFromSnapshot, getWorkerHealthFromSnapshot } from "@/lib/engine/monitoringEngine";

export type ReportStatus = "Good" | "Watch" | "Critical";
export type ZoneRiskLevel = "High" | "Medium" | "Low";
export type HealthRiskIndex = "Low" | "Medium" | "High";

export interface IncidentCategoryRow {
  category: string;
  count: number;
  trendPct: number;
}

export interface ZoneRiskRow {
  zoneName: string;
  level: ZoneRiskLevel;
}

export interface BenchmarkRow {
  name: string;
  target: string;
  value: string;
  pass: boolean;
}

export interface FactoryReportData {
  overallStatus: ReportStatus;
  keyDrivers: string[];
  focusAreas: string[];
  helmetComplianceMonth: number;
  ppeComplianceMonth: number;
  totalViolationsMonth: number;
  highSeverityIncidentsMonth: number;
  avgResponseTimeMinutes: number;
  avgResolutionTimeMinutes: number;
  inspectionReadinessScore: number;
  incidentBreakdown: IncidentCategoryRow[];
  zoneRisk: ZoneRiskRow[];
  workersMonitored: number;
  heatStressWarningsMonth: number;
  fatigueWarningsMonth: number;
  healthRiskIndex: HealthRiskIndex;
  complianceBenchmarks: BenchmarkRow[];
  trendViolations7: number[];
  trendCompliance7: number[];
  trendHighSeverity7: number[];
  trendViolations30: number[];
  trendCompliance30: number[];
  recommendations: string[];
  reportGeneratedAt: string;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function round0(n: number): number {
  return Math.round(n);
}

export function getFactoryReport(
  factoryId: string,
  factory: Factory | undefined,
  engineState: EngineState | EngineStateSnapshot
): FactoryReportData | null {
  if (!factory) return null;
  const fs = getFactoryStateFromSnapshot(engineState, factoryId);
  const workers = getWorkerHealthFromSnapshot(engineState, factoryId);

  const statusMap: Record<string, ReportStatus> = {
    SAFE: "Good",
    WATCH: "Watch",
    ALERT: "Critical",
  };
  const overallStatus: ReportStatus = fs ? statusMap[fs.status] ?? "Watch" : "Watch";

  const helmetMonth = fs ? round1(fs.helmetCompliance) : factory.baselineHelmetCompliance;
  const ppeMonth = fs ? round1(fs.ppeCompliance) : factory.baselineHelmetCompliance + 2;
  const totalViolationsMonth = fs ? Math.min(99, round0(fs.violationsToday * 12 + fs.incidents.length)) : round0(factory.baselineIncidentFrequency * 15);
  const highSeverityCount = fs ? fs.incidents.filter((i) => i.severity === "high" || i.severity === "critical").length : 0;
  const highSeverityMonth = Math.min(99, round0(highSeverityCount * 3 + totalViolationsMonth * 0.2));
  const avgResponse = fs ? round0(fs.avgAcknowledgeTimeMinutes) : 2;
  const avgResolution = fs ? round0(fs.avgResolveTimeMinutes) : 12;
  const inspectionReadiness = fs ? round0(fs.safetyScore) : round0(helmetMonth * 0.4 + (avgResponse <= 2 ? 15 : 0) + (avgResolution <= 15 ? 15 : 0));

  const heatStress = workers.filter((w) => w.riskType === "heat_stress" && w.status !== "NORMAL").length;
  const fatigue = workers.filter((w) => w.riskType === "fatigue" && w.status !== "NORMAL").length;
  const heatStressMonth = round0(heatStress * 4);
  const fatigueMonth = round0(fatigue * 4);
  const totalHealthWarnings = fs?.healthWarnings ?? 0;
  const healthRiskIndex: HealthRiskIndex =
    totalHealthWarnings >= 4 ? "High" : totalHealthWarnings >= 2 ? "Medium" : "Low";

  const incidentByCategory: Record<string, number> = {
    "Missing Helmet": 0,
    "Missing Vest": 0,
    "Restricted Zone Entry": 0,
    "Unsafe Behavior": 0,
    "Vehicle/Fleet Risk": 0,
  };
  if (fs) {
    fs.incidents.forEach((i) => {
      if (i.type === "Restricted Area Entry") incidentByCategory["Restricted Zone Entry"]++;
      else if (i.type === "Fatigue Risk" || i.type === "Heat Stress Risk") incidentByCategory["Unsafe Behavior"]++;
      else if (i.type in incidentByCategory) incidentByCategory[i.type]++;
    });
  }
  const seed = (factoryId.length + (factoryId.charCodeAt(0) ?? 0)) % 5;
  const incidentBreakdown: IncidentCategoryRow[] = Object.entries(incidentByCategory).map(([category, count], idx) => {
    const lastMonth = Math.max(1, count - 1 + ((seed + idx) % 3) - 1);
    const trendPct = lastMonth === 0 ? (count === 0 ? 0 : 100) : round0(((count - lastMonth) / lastMonth) * 100);
    return { category, count, trendPct };
  });

  const zones = factory.monitoredZones;
  const topRisks = fs?.topHighRiskZones ?? zones.slice(0, 2);
  const zoneRisk: ZoneRiskRow[] = zones.map((z) => {
    const idx = topRisks.indexOf(z);
    let level: ZoneRiskLevel = "Low";
    if (idx === 0) level = "High";
    else if (idx === 1 || idx === 2) level = "Medium";
    return { zoneName: z, level };
  });

  const helmetPass = helmetMonth >= 95;
  const ackPass = avgResponse <= 2;
  const resolvePass = avgResolution <= 15;
  const healthThreshold = totalHealthWarnings <= 3;
  const trainingPass = true;
  const complianceBenchmarks: BenchmarkRow[] = [
    { name: "Helmet Compliance", target: "95%", value: `${helmetMonth}%`, pass: helmetPass },
    { name: "Max Acknowledge Time", target: "2 min", value: `${avgResponse} min`, pass: ackPass },
    { name: "Max Resolve Time", target: "15 min", value: `${avgResolution} min`, pass: resolvePass },
    { name: "Health Warnings Rate", target: "≤ 3 per period", value: `${totalHealthWarnings}`, pass: healthThreshold },
    { name: "Training Completion", target: "100%", value: "100%", pass: trainingPass },
  ];

  const trendViolations7 = fs?.trendViolations ?? new Array(7).fill(0);
  const trendCompliance7 = fs?.trendCompliance ?? new Array(7).fill(round0(helmetMonth));
  const trendHighSeverity7 = new Array(7).fill(0).map((_, i) => round0((trendViolations7[i] ?? 0) * 0.3));
  const trendViolations30 = [...trendViolations7, ...trendViolations7.slice(-3), ...trendViolations7, ...trendViolations7.slice(-2)].slice(0, 30);
  const trendCompliance30 = [...trendCompliance7, ...trendCompliance7.slice(-3), ...trendCompliance7, ...trendCompliance7.slice(-2)].slice(0, 30);

  const keyDrivers: string[] = [];
  if (helmetMonth >= 94) keyDrivers.push("Helmet compliance at or above target.");
  else keyDrivers.push("Helmet compliance below 95% target.");
  if (fs && fs.incidents.some((i) => i.type === "Restricted Area Entry")) keyDrivers.push("Restricted zone entries observed; access control review recommended.");
  if (helmetMonth >= 95 && avgResponse <= 2) keyDrivers.push("Response times within regulatory limits.");
  if (totalViolationsMonth > 10) keyDrivers.push("Violation count this period above baseline.");
  if (keyDrivers.length === 0) keyDrivers.push("Compliance and response metrics within acceptable range.");

  const focusAreas: string[] = [];
  if (helmetMonth < 95) focusAreas.push("Helmet compliance");
  if (topRisks.length > 0) focusAreas.push(`High-risk zones (e.g. ${topRisks[0]})`);
  if (totalHealthWarnings > 2) focusAreas.push("Workforce heat stress and fatigue indicators");
  if (focusAreas.length === 0) focusAreas.push("Sustain current controls", "Continue routine audits");

  const recommendations: string[] = [];
  if (topRisks.length > 0)
    recommendations.push(`Increase PPE checks at ${topRisks[0]} during shift change (observed highest risk concentration).`);
  if (helmetMonth < 95 && topRisks.length > 1)
    recommendations.push(`Targeted awareness campaign for helmet compliance in ${topRisks[1]}.`);
  else if (helmetMonth < 95)
    recommendations.push(`Targeted awareness campaign for helmet compliance in high-activity zones.`);
  if (heatStressMonth > 2 || fatigueMonth > 2)
    recommendations.push("Adjust hydration and rest schedule due to elevated heat stress and fatigue indicators.");
  if (avgResolution > 15)
    recommendations.push("Reduce average resolution time to meet 15-minute benchmark.");
  if (recommendations.length < 3) {
    recommendations.push("Maintain current inspection readiness and documentation.");
    recommendations.push("Schedule next regulatory review as planned.");
  }

  return {
    overallStatus,
    keyDrivers,
    focusAreas,
    helmetComplianceMonth: round1(helmetMonth),
    ppeComplianceMonth: round1(ppeMonth),
    totalViolationsMonth,
    highSeverityIncidentsMonth: highSeverityMonth,
    avgResponseTimeMinutes: avgResponse,
    avgResolutionTimeMinutes: avgResolution,
    inspectionReadinessScore: Math.min(100, inspectionReadiness),
    incidentBreakdown,
    zoneRisk,
    workersMonitored: factory.numberOfWorkers,
    heatStressWarningsMonth: heatStressMonth,
    fatigueWarningsMonth: fatigueMonth,
    healthRiskIndex,
    complianceBenchmarks,
    trendViolations7,
    trendCompliance7,
    trendHighSeverity7,
    trendViolations30,
    trendCompliance30,
    recommendations: recommendations.slice(0, 5),
    reportGeneratedAt: new Date().toISOString(),
  };
}
