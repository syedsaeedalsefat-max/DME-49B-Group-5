import { AlertTriangle, Bot, CheckCircle2, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { AnalyticalResult } from '../analytical';
import { APP_CONFIG } from '../config';

interface TelemetryPanelProps {
  metrics: AnalyticalResult;
  lastMessage: string;
}

export function TelemetryPanel({ metrics, lastMessage }: TelemetryPanelProps) {
  const isCritical = metrics.status === 'CRITICAL';

  return (
    <section
      aria-label="System Status and AI Instruction"
      className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-[#111A2E] p-4 shadow-lg"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Structural Status
        </h2>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide ${
            isCritical
              ? 'animate-pulse border border-red-500/60 bg-red-600/20 text-red-400'
              : 'border border-emerald-500/50 bg-emerald-600/20 text-emerald-400'
          }`}
        >
          {isCritical ? (
            <ShieldAlert className="h-4 w-4" />
          ) : (
            <ShieldCheck className="h-4 w-4" />
          )}
          {metrics.status}
        </span>
      </div>

      <div className="space-y-2 rounded-lg border border-slate-800 bg-[#0B1220] p-3">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Design Target Checks
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-300">
            Factor of Safety (&ge; {APP_CONFIG.targets.minFoS.toFixed(1)})
          </span>
          <span
            className={`inline-flex items-center gap-1 font-mono font-semibold ${
              metrics.fosPass ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {metrics.fosPass ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" />
            )}
            {Number.isFinite(metrics.fos) ? metrics.fos.toFixed(2) : '∞'}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-300">
            Max Deflection (&le; {APP_CONFIG.targets.maxDeflectionMm.toFixed(1)} mm)
          </span>
          <span
            className={`inline-flex items-center gap-1 font-mono font-semibold ${
              metrics.deflectionPass ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {metrics.deflectionPass ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" />
            )}
            {metrics.deflectionMm.toFixed(2)} mm
          </span>
        </div>
      </div>

      <div
        className={`flex flex-1 flex-col gap-2 rounded-lg border p-3.5 ${
          isCritical
            ? 'border-red-600/40 bg-red-950/20'
            : 'border-emerald-600/30 bg-emerald-950/15'
        }`}
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
          <Bot className="h-4 w-4" />
          <span>AI Instruction</span>
        </div>
        <p className="text-sm leading-relaxed text-slate-200">{lastMessage}</p>
        <p className="mt-auto pt-2 text-[11px] text-slate-400">
          Voice alerts trigger on NOMINAL / CRITICAL state changes (4 s debounce).
        </p>
      </div>
    </section>
  );
}
