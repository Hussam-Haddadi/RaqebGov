export type SiteStatus = "SAFE" | "WATCH" | "ALERT";
export type IncidentStatus = "CREATED" | "ACKNOWLEDGED" | "RESOLVED";
export type IncidentType =
  | "Missing Helmet"
  | "Missing Vest"
  | "Restricted Area Entry"
  | "Fatigue Risk"
  | "Heat Stress Risk";
export type Severity = "low" | "medium" | "high" | "critical";
export type RiskProfile = "low" | "medium" | "high";

export interface Factory {
  id: string;
  name: string;
  region: string;
  industryType: string;
  numberOfCameras: number;
  numberOfWorkers: number;
  monitoredZones: string[];
  baselineHelmetCompliance: number;
  baselineIncidentFrequency: number;
  riskProfile: RiskProfile;
}

export interface FactoryState {
  factoryId: string;
  safetyScore: number;
  helmetCompliance: number;
  ppeCompliance: number;
  violationsToday: number;
  activeAlerts: number;
  healthWarnings: number;
  highRiskSites: number;
  lastIncidentTime: string | null;
  mostCommonViolation: string;
  avgAcknowledgeTimeMinutes: number;
  avgResolveTimeMinutes: number;
  topHighRiskZones: string[];
  status: SiteStatus;
  incidents: Incident[];
  trendViolations: number[];
  trendCompliance: number[];
  trendHealthWarnings: number[];
  updatedAt: number;
}

export interface Incident {
  id: string;
  factoryId: string;
  type: IncidentType;
  severity: Severity;
  zone: string;
  status: IncidentStatus;
  createdAt: string;
  acknowledgedAt: string | null;
  resolvedAt: string | null;
  snapshotUrl: string | null;
  confidenceScore: number;
  timeline: TimelineEvent[];
  recommendedAction: string;
}

export interface TimelineEvent {
  time: string;
  label: string;
}

export interface WorkerHealth {
  id: string;
  name: string;
  heartRate: number;
  temperature: number;
  bloodPressureSystolic: number;
  bloodPressureDiastolic: number;
  status: "NORMAL" | "WARNING" | "CRITICAL";
  riskType?: "heat_stress" | "fatigue";
}

export interface NationalOverview {
  nationalSafetyScore: number;
  activeAlerts: number;
  violationsToday: number;
  highRiskSitesCount: number;
  healthWarningsCount: number;
  factoryRankings: FactoryRankingRow[];
  trendViolations: number[];
  trendCompliance: number[];
  updatedAt: number;
}

export interface FactoryRankingRow {
  factoryId: string;
  factoryName: string;
  safetyScore: number;
  helmetCompliance: number;
  activeAlerts: number;
  lastIncidentTime: string | null;
}
