"use client";

import React, { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";
import {
  getEngineState,
  getNationalOverview,
  getServerEngineSnapshot,
  startMonitoringEngine,
  subscribe,
} from "@/lib/engine/monitoringEngine";
import type { EngineState, EngineStateSnapshot } from "@/lib/engine/monitoringEngine";
import type { NationalOverview } from "@/lib/data/types";

type EngineStateOrSnapshot = EngineState | EngineStateSnapshot;

type MonitoringContextValue = {
  engineState: EngineStateOrSnapshot;
  nationalOverview: NationalOverview;
  refresh: () => void;
};

const MonitoringContext = createContext<MonitoringContextValue | null>(null);

function getSnapshot(): EngineStateOrSnapshot {
  return getEngineState();
}

function getServerSnapshot(): EngineStateOrSnapshot {
  return getServerEngineSnapshot();
}

export function MonitoringProvider({ children }: { children: React.ReactNode }) {
  const engineState = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    startMonitoringEngine();
  }, []);

  const refresh = useCallback(() => {
    getSnapshot();
  }, []);

  const nationalOverview = getNationalOverview();

  return (
    <MonitoringContext.Provider
      value={{
        engineState,
        nationalOverview,
        refresh,
      }}
    >
      {children}
    </MonitoringContext.Provider>
  );
}

export function useMonitoring() {
  const ctx = useContext(MonitoringContext);
  if (!ctx) throw new Error("useMonitoring must be used within MonitoringProvider");
  return ctx;
}
