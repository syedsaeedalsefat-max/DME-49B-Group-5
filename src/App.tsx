import { useEffect, useMemo, useState } from 'react';
import { calculateBracketMetrics } from './analytical';
import { BracketScene } from './components/BracketScene';
import { ControlsPanel } from './components/ControlsPanel';
import { Hero } from './components/Hero';
import { TelemetryPanel } from './components/TelemetryPanel';
import { APP_CONFIG } from './config';
import { useAlarm } from './hooks/useAlarm';

function readStoredNumber(key: string, fallback: number): number {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function readStoredBoolean(key: string, fallback: boolean): boolean {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return raw === 'true';
  } catch {
    return fallback;
  }
}

function writeStoredValue(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export default function App() {
  const [loadN, setLoadN] = useState<number>(() =>
    readStoredNumber(APP_CONFIG.storageKeys.load, APP_CONFIG.defaults.loadN),
  );
  const [thicknessMm, setThicknessMm] = useState<number>(() =>
    readStoredNumber(APP_CONFIG.storageKeys.thickness, APP_CONFIG.defaults.thicknessMm),
  );
  const [gusset, setGusset] = useState<boolean>(() =>
    readStoredBoolean(APP_CONFIG.storageKeys.gusset, APP_CONFIG.defaults.gusset),
  );
  const [muted, setMuted] = useState<boolean>(() =>
    readStoredBoolean(APP_CONFIG.storageKeys.muted, APP_CONFIG.defaults.muted),
  );

  useEffect(() => {
    writeStoredValue(APP_CONFIG.storageKeys.load, String(loadN));
  }, [loadN]);

  useEffect(() => {
    writeStoredValue(APP_CONFIG.storageKeys.thickness, String(thicknessMm));
  }, [thicknessMm]);

  useEffect(() => {
    writeStoredValue(APP_CONFIG.storageKeys.gusset, String(gusset));
  }, [gusset]);

  useEffect(() => {
    writeStoredValue(APP_CONFIG.storageKeys.muted, String(muted));
  }, [muted]);

  const metrics = useMemo(
    () => calculateBracketMetrics({ loadN, thicknessMm, gusset }),
    [loadN, thicknessMm, gusset],
  );

  const { lastMessage } = useAlarm({
    status: metrics.status,
    deflectionMm: metrics.deflectionMm,
    fos: metrics.fos,
    muted,
  });

  const handleReset = () => {
    setLoadN(APP_CONFIG.defaults.loadN);
    setThicknessMm(APP_CONFIG.defaults.thicknessMm);
    setGusset(APP_CONFIG.defaults.gusset);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B1220] text-slate-100">
      <Hero muted={muted} onToggleMute={() => setMuted((prev) => !prev)} />

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <TelemetryPanel metrics={metrics} lastMessage={lastMessage} />
        </div>

        <div className="lg:col-span-6">
          <BracketScene
            loadN={loadN}
            thicknessMm={thicknessMm}
            gusset={gusset}
            deflectionMm={metrics.deflectionMm}
            isCritical={metrics.status === 'CRITICAL'}
          />
        </div>

        <div className="lg:col-span-3">
          <ControlsPanel
            loadN={loadN}
            thicknessMm={thicknessMm}
            gusset={gusset}
            metrics={metrics}
            onLoadChange={setLoadN}
            onThicknessChange={setThicknessMm}
            onGussetToggle={() => setGusset((prev) => !prev)}
            onReset={handleReset}
          />
        </div>
      </main>
    </div>
  );
}
