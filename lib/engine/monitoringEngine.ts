import {
  type Factory,
  type FactoryState,
  type Incident,
  type IncidentStatus,
  type IncidentType,
  type Severity,
  type WorkerHealth,
} from "@/lib/data/types";
import { SEED_FACTORIES, WORKER_NAMES, ZONE_NAMES_BY_FACTORY } from "@/lib/data/seed";
import { computeSafetyScore, scoreToStatus } from "@/lib/utils/safetyScore";

const INCIDENT_TYPES: IncidentType[] = [
  "Missing Helmet",
  "Missing Vest",
  "Restricted Area Entry",
  "Fatigue Risk",
  "Heat Stress Risk",
];

const SEVERITIES: Severity[] = ["low", "medium", "high", "critical"];

let incidentIdCounter = 1;
function nextIncidentId(): string {
  return `inc-${Date.now()}-${incidentIdCounter++}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  return `${diffHours}h ago`;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export type EngineState = {
  factoryStates: Map<string, FactoryState>;
  workerHealthByFactory: Map<string, WorkerHealth[]>;
  nationalTrendViolations: number[];
  nationalTrendCompliance: number[];
};

/** Serializable shape for SSR; avoid passing Map over the wire */
export type EngineStateSnapshot = {
  factoryStates: Record<string, FactoryState>;
  workerHealthByFactory: Record<string, WorkerHealth[]>;
  nationalTrendViolations: number[];
  nationalTrendCompliance: number[];
};

const state: EngineState = {
  factoryStates: new Map(),
  workerHealthByFactory: new Map(),
  nationalTrendViolations: new Array(7).fill(0).map(() => Math.floor(randomInRange(2, 12))),
  nationalTrendCompliance: new Array(7).fill(0).map(() => Math.floor(randomInRange(88, 98))),
};

export function getServerEngineSnapshot(): EngineStateSnapshot {
  return {
    factoryStates: {},
    workerHealthByFactory: {},
    nationalTrendViolations: [],
    nationalTrendCompliance: [],
  };
}

let listeners: Array<() => void> = [];
export function subscribe(listener: () => void): () => void {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

function notify() {
  listeners.forEach((l) => l());
}

function createInitialState(factory: Factory): FactoryState {
  const zones = factory.monitoredZones;
  const trendV = new Array(7).fill(0).map(() => Math.floor(randomInRange(0, factory.baselineIncidentFrequency * 2)));
  const trendC = new Array(7).fill(0).map(() => Math.floor(randomInRange(factory.baselineHelmetCompliance - 5, factory.baselineHelmetCompliance + 2)));
  const trendH = new Array(7).fill(0).map(() => Math.floor(randomInRange(0, 4)));
  return {
    factoryId: factory.id,
    safetyScore: Math.min(100, factory.baselineHelmetCompliance + 2),
    helmetCompliance: factory.baselineHelmetCompliance,
    ppeCompliance: Math.min(100, factory.baselineHelmetCompliance + randomInRange(-2, 4)),
    violationsToday: Math.floor(randomInRange(0, factory.baselineIncidentFrequency * 3)),
    activeAlerts: 0,
    healthWarnings: Math.floor(randomInRange(0, 3)),
    highRiskSites: factory.riskProfile === "high" ? 1 : 0,
    lastIncidentTime: null,
    mostCommonViolation: "Missing Helmet",
    avgAcknowledgeTimeMinutes: randomInRange(1, 3),
    avgResolveTimeMinutes: randomInRange(8, 18),
    topHighRiskZones: zones.slice(0, 3),
    status: "SAFE",
    incidents: [],
    trendViolations: trendV,
    trendCompliance: trendC,
    trendHealthWarnings: trendH,
    updatedAt: Date.now(),
  };
}

function createIncident(factoryId: string): Incident {
  const zones = ZONE_NAMES_BY_FACTORY[factoryId] ?? ["Work Area"];
  const type = pick(INCIDENT_TYPES);
  const severity = pick(SEVERITIES);
  const zone = pick(zones);
  const createdAt = nowIso();
  const confidence = Math.floor(randomInRange(85, 99));
  const recommendedActions: Record<IncidentType, string> = {
    "Missing Helmet": "Dispatch supervisor to zone; ensure PPE availability at station.",
    "Missing Vest": "Verify high-visibility vest issue; replace if damaged.",
    "Restricted Area Entry": "Alert security; verify authorization and escort if required.",
    "Fatigue Risk": "Recommend break; rotate task if possible; log for follow-up.",
    "Heat Stress Risk": "Provide water and shade; monitor vitals; consider rest period.",
  };
  return {
    id: nextIncidentId(),
    factoryId,
    type,
    severity,
    zone,
    status: "CREATED",
    createdAt,
    acknowledgedAt: null,
    resolvedAt: null,
    snapshotUrl: null,
    confidenceScore: confidence,
    timeline: [{ time: createdAt, label: "Incident detected" }],
    recommendedAction: recommendedActions[type],
  };
}

function ensureWorkerHealth(factory: Factory): WorkerHealth[] {
  const existing = state.workerHealthByFactory.get(factory.id);
  if (existing && existing.length >= 6) return existing;

  const workers: WorkerHealth[] = WORKER_NAMES.slice(0, 6).map((name, i) => {
    const statusRoll = Math.random();
    let status: "NORMAL" | "WARNING" | "CRITICAL" = "NORMAL";
    let heartRate = 72 + Math.floor(Math.random() * 16);
    let temp = 36.2 + Math.random() * 1.2;
    let bpS = 115 + Math.floor(Math.random() * 20);
    let bpD = 72 + Math.floor(Math.random() * 12);
    if (statusRoll > 0.85) {
      status = "CRITICAL";
      heartRate = 95 + Math.floor(Math.random() * 25);
      temp = 37.8 + Math.random() * 1.5;
      bpS = 145 + Math.floor(Math.random() * 25);
      bpD = 92 + Math.floor(Math.random() * 15);
    } else if (statusRoll > 0.7) {
      status = "WARNING";
      heartRate = 85 + Math.floor(Math.random() * 15);
      temp = 37.2 + Math.random() * 0.6;
    }
    return {
      id: `worker-${factory.id}-${i}`,
      name,
      heartRate,
      temperature: Math.round(temp * 10) / 10,
      bloodPressureSystolic: bpS,
      bloodPressureDiastolic: bpD,
      status,
      riskType: status !== "NORMAL" ? (Math.random() > 0.5 ? "heat_stress" : "fatigue") : undefined,
    };
  });
  state.workerHealthByFactory.set(factory.id, workers);
  return workers;
}

export function getFactories(): Factory[] {
  return SEED_FACTORIES;
}

export function getFactory(id: string): Factory | undefined {
  return SEED_FACTORIES.find((f) => f.id === id);
}

export function getEngineState(): EngineState {
  return state;
}

export function getFactoryStateFromSnapshot(
  snapshot: EngineState | EngineStateSnapshot,
  factoryId: string
): FactoryState | undefined {
  const fs = snapshot.factoryStates;
  if (fs instanceof Map) return fs.get(factoryId);
  return (fs as Record<string, FactoryState>)[factoryId];
}

export function getWorkerHealthFromSnapshot(
  snapshot: EngineState | EngineStateSnapshot,
  factoryId: string
): WorkerHealth[] {
  const wh = snapshot.workerHealthByFactory;
  if (wh instanceof Map) return wh.get(factoryId) ?? [];
  return (wh as Record<string, WorkerHealth[]>)[factoryId] ?? [];
}

export function getFactoryState(factoryId: string): FactoryState | undefined {
  return state.factoryStates.get(factoryId);
}

export function acknowledgeIncident(factoryId: string, incidentId: string): void {
  const fs = state.factoryStates.get(factoryId);
  if (!fs) return;
  const inc = fs.incidents.find((i) => i.id === incidentId);
  if (!inc || inc.status !== "CREATED") return;
  const now = nowIso();
  inc.status = "ACKNOWLEDGED";
  inc.acknowledgedAt = now;
  inc.timeline.push({ time: now, label: "Acknowledged by operator" });
  fs.updatedAt = Date.now();
  recalcFactoryState(fs);
  notify();
}

export function resolveIncident(factoryId: string, incidentId: string): void {
  const fs = state.factoryStates.get(factoryId);
  if (!fs) return;
  const inc = fs.incidents.find((i) => i.id === incidentId);
  if (!inc) return;
  const now = nowIso();
  inc.status = "RESOLVED";
  inc.resolvedAt = now;
  inc.timeline.push({ time: now, label: "Resolved" });
  fs.updatedAt = Date.now();
  recalcFactoryState(fs);
  notify();
}

function recalcFactoryState(fs: FactoryState): void {
  const active = fs.incidents.filter((i) => i.status !== "RESOLVED");
  fs.activeAlerts = active.length;
  const resolved = fs.incidents.filter((i) => i.status === "RESOLVED");
  if (resolved.length > 0) {
    const ackTimes: number[] = [];
    const resolveTimes: number[] = [];
    resolved.forEach((i) => {
      if (i.acknowledgedAt)
        ackTimes.push((new Date(i.acknowledgedAt).getTime() - new Date(i.createdAt).getTime()) / 60000);
      if (i.resolvedAt && i.acknowledgedAt)
        resolveTimes.push((new Date(i.resolvedAt).getTime() - new Date(i.acknowledgedAt).getTime()) / 60000);
    });
    if (ackTimes.length) fs.avgAcknowledgeTimeMinutes = Math.round(ackTimes.reduce((a, b) => a + b, 0) / ackTimes.length * 10) / 10;
    if (resolveTimes.length) fs.avgResolveTimeMinutes = Math.round(resolveTimes.reduce((a, b) => a + b, 0) / resolveTimes.length * 10) / 10;
  }
  const lastByTime = [...fs.incidents].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
  fs.lastIncidentTime = lastByTime ? formatTime(lastByTime.createdAt) : null;
  const typeCount: Record<string, number> = {};
  fs.incidents.forEach((i) => {
    typeCount[i.type] = (typeCount[i.type] ?? 0) + 1;
  });
  const sorted = Object.entries(typeCount).sort((a, b) => b[1] - a[1]);
  fs.mostCommonViolation = sorted[0]?.[0] ?? "Missing Helmet";
  fs.helmetCompliance = Math.max(70, Math.min(100, fs.helmetCompliance + (active.length ? -0.5 : 0.2)));
  fs.ppeCompliance = Math.max(72, Math.min(100, fs.ppeCompliance + (active.length ? -0.3 : 0.1)));
  fs.violationsToday = fs.incidents.filter((i) => {
    const d = new Date(i.createdAt);
    const today = new Date();
    return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
  }).length;
  const workers = state.workerHealthByFactory.get(fs.factoryId) ?? [];
  fs.healthWarnings = workers.filter((w) => w.status !== "NORMAL").length;
  fs.safetyScore = computeSafetyScore({
    helmetCompliance: fs.helmetCompliance,
    ppeCompliance: fs.ppeCompliance,
    activeAlerts: fs.activeAlerts,
    avgAcknowledgeMinutes: fs.avgAcknowledgeTimeMinutes,
    avgResolveMinutes: fs.avgResolveTimeMinutes,
    healthWarnings: fs.healthWarnings,
    violationsToday: fs.violationsToday,
  });
  fs.status = scoreToStatus(fs.safetyScore);
}

function tick(): void {
  const factories = SEED_FACTORIES;
  factories.forEach((factory) => {
    let fs = state.factoryStates.get(factory.id);
    if (!fs) {
      fs = createInitialState(factory);
      state.factoryStates.set(factory.id, fs);
    }
    ensureWorkerHealth(factory);

    const roll = Math.random();
    const freq = factory.baselineIncidentFrequency;
    const threshold = 0.02 + (freq / 20);
    if (roll < threshold && fs.incidents.filter((i) => i.status === "CREATED" || i.status === "ACKNOWLEDGED").length < 5) {
      const inc = createIncident(factory.id);
      fs.incidents.unshift(inc);
      fs.activeAlerts = fs.incidents.filter((i) => i.status !== "RESOLVED").length;
      fs.lastIncidentTime = formatTime(inc.createdAt);
      fs.violationsToday = fs.incidents.filter((i) => {
        const d = new Date(i.createdAt);
        const today = new Date();
        return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
      }).length;
    }

    fs.trendViolations = [...fs.trendViolations];
    fs.trendViolations[6] = fs.violationsToday;
    for (let i = 5; i >= 0; i--) {
      fs.trendViolations[i] = Math.max(0, (fs.trendViolations[i] ?? 0) + Math.floor(Math.random() * 3) - 1);
    }
    fs.trendCompliance = [...fs.trendCompliance];
    fs.trendCompliance[6] = Math.round(fs.helmetCompliance);
    fs.trendHealthWarnings = [...fs.trendHealthWarnings];
    fs.trendHealthWarnings[6] = fs.healthWarnings;
    fs.updatedAt = Date.now();
    recalcFactoryState(fs);
  });

  state.nationalTrendViolations = new Array(7).fill(0).map((_, i) => {
    let sum = 0;
    state.factoryStates.forEach((fs) => {
      sum += fs.trendViolations[i] ?? 0;
    });
    return sum;
  });
  state.nationalTrendCompliance = new Array(7).fill(0).map((_, i) => {
    let sum = 0;
    let count = 0;
    state.factoryStates.forEach((fs) => {
      sum += fs.trendCompliance[i] ?? 0;
      count++;
    });
    return count ? Math.round(sum / count) : 0;
  });

  notify();
}

let intervalId: ReturnType<typeof setInterval> | null = null;

export function startMonitoringEngine(): void {
  if (intervalId) return;
  tick();
  intervalId = setInterval(tick, 8000);
}

export function stopMonitoringEngine(): void {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

export function getNationalOverview() {
  const factoryStates = Array.from(state.factoryStates.values());
  const nationalSafetyScore =
    factoryStates.length === 0
      ? 85
      : Math.round(
          factoryStates.reduce((a, b) => a + b.safetyScore, 0) / factoryStates.length
        );
  const activeAlerts = factoryStates.reduce((a, b) => a + b.activeAlerts, 0);
  const violationsToday = factoryStates.reduce((a, b) => a + b.violationsToday, 0);
  const highRiskSitesCount = factoryStates.filter((f) => f.status === "ALERT").length;
  const healthWarningsCount = factoryStates.reduce((a, b) => a + b.healthWarnings, 0);
  const factoryRankings = SEED_FACTORIES.map((f) => {
    const fs = state.factoryStates.get(f.id);
    return {
      factoryId: f.id,
      factoryName: f.name,
      safetyScore: fs?.safetyScore ?? 0,
      helmetCompliance: fs?.helmetCompliance ?? 0,
      activeAlerts: fs?.activeAlerts ?? 0,
      lastIncidentTime: fs?.lastIncidentTime ?? null,
    };
  }).sort((a, b) => b.safetyScore - a.safetyScore);

  return {
    nationalSafetyScore,
    activeAlerts,
    violationsToday,
    highRiskSitesCount,
    healthWarningsCount,
    factoryRankings,
    trendViolations: state.nationalTrendViolations,
    trendCompliance: state.nationalTrendCompliance,
    updatedAt: Date.now(),
  };
}
