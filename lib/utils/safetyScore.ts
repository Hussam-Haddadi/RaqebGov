import type { SiteStatus } from "@/lib/data/types";

export function computeSafetyScore(params: {
  helmetCompliance: number;
  ppeCompliance: number;
  activeAlerts: number;
  avgAcknowledgeMinutes: number;
  avgResolveMinutes: number;
  healthWarnings: number;
  violationsToday: number;
}): number {
  const {
    helmetCompliance,
    ppeCompliance,
    activeAlerts,
    avgAcknowledgeMinutes,
    avgResolveMinutes,
    healthWarnings,
    violationsToday,
  } = params;

  let score = 50;

  score += (helmetCompliance / 100) * 15;
  score += (ppeCompliance / 100) * 15;
  score -= Math.min(activeAlerts * 3, 20);
  score -= Math.min(healthWarnings * 0.5, 10);
  score -= Math.min(violationsToday * 0.8, 15);

  if (avgAcknowledgeMinutes <= 2) score += 5;
  else if (avgAcknowledgeMinutes <= 5) score += 2;
  else score -= Math.min(avgAcknowledgeMinutes, 10);

  if (avgResolveMinutes <= 15) score += 5;
  else if (avgResolveMinutes <= 30) score += 1;
  else score -= Math.min((avgResolveMinutes - 30) / 5, 10);

  return Math.round(Math.max(0, Math.min(100, score)));
}

export function scoreToStatus(score: number): SiteStatus {
  if (score >= 80) return "SAFE";
  if (score >= 60) return "WATCH";
  return "ALERT";
}
