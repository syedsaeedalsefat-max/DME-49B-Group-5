import { RotateCcw, ShieldPlus } from 'lucide-react';
import type { AnalyticalResult } from '../analytical';
import { APP_CONFIG } from '../config';

interface ControlsPanelProps {
  loadN: number;
  thicknessMm: number;
  gusset: boolean;
  metrics: AnalyticalResult;
  onLoadChange: (value: number) => void;
  onThicknessChange: (value: number) => void;
  onGussetToggle: () => void;
  onReset: () => void;
}

export function ControlsPanel({
  loadN,
  thicknessMm,
  gusset,
  metrics,
  onLoadChange,
  onThicknessChange,
  onGussetToggle,
  onReset,
}: ControlsPanelProps) {
  return (
    <section
      aria-label="Simulation Controls and Live Readouts"
      className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-[#111A2E] p-4 shadow-lg"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Parameters &amp; Telemetry
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#0B1220] px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:border-amber-500/50 hover:text-amber-300"
        >
          <RotateCcw className="h-3 w-3" />
          Baseline
        </button>
      </div>

      {/* Load Slider */}
      <div className="space-y-1.5 rounded-lg border border-slate-800 bg-[#0B1220] p-3">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="load-slider" className="font-medium text-slate-200">
            Applied Load (P)
          </label>
          <span className="font-mono font-bold text-amber-400">
            {loadN.toLocaleString()} N
          </span>
        </div>
        <input
          id="load-slider"
          type="range"
          className="marine-slider w-full"
          min={APP_CONFIG.limits.loadMinN}
          max={APP_CONFIG.limits.loadMaxN}
          step={APP_CONFIG.limits.loadStepN}
          value={loadN}
          onChange={(e) => onLoadChange(Number(e.target.value))}
        />
        <div className="flex justify-between text-[10px] text-slate-500">
          <span>{APP_CONFIG.limits.loadMinN} N</span>
          <span>Default: {APP_CONFIG.defaults.loadN.toLocaleString()} N</span>
          <span>{APP_CONFIG.limits.loadMaxN.toLocaleString()} N</span>
        </div>
      </div>

      {/* Thickness Slider */}
      <div className="space-y-1.5 rounded-lg border border-slate-800 bg-[#0B1220] p-3">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="thickness-slider" className="font-medium text-slate-200">
            Plate Thickness (t)
          </label>
          <span className="font-mono font-bold text-amber-400">
            {thicknessMm.toFixed(1)} mm
          </span>
        </div>
        <input
          id="thickness-slider"
          type="range"
          className="marine-slider w-full"
          min={APP_CONFIG.limits.thicknessMinMm}
          max={APP_CONFIG.limits.thicknessMaxMm}
          step={APP_CONFIG.limits.thicknessStepMm}
          value={thicknessMm}
          onChange={(e) => onThicknessChange(Number(e.target.value))}
        />
        <div className="flex justify-between text-[10px] text-slate-500">
          <span>{APP_CONFIG.limits.thicknessMinMm} mm</span>
          <span>Default: {APP_CONFIG.defaults.thicknessMm} mm</span>
          <span>{APP_CONFIG.limits.thicknessMaxMm} mm</span>
        </div>
      </div>

      {/* Gusset Toggle */}
      <button
        type="button"
        role="switch"
        aria-checked={gusset}
        onClick={onGussetToggle}
        className={`flex items-center justify-between rounded-lg border p-3 text-left transition ${
          gusset
            ? 'border-sky-500/60 bg-sky-950/30 text-sky-200'
            : 'border-slate-800 bg-[#0B1220] text-slate-300 hover:border-slate-700'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <ShieldPlus className={`h-4 w-4 ${gusset ? 'text-sky-400' : 'text-slate-400'}`} />
          <div>
            <div className="text-xs font-semibold">Gusset Reinforcement</div>
            <div className="text-[11px] text-slate-400">
              Reduces effective span L: 200 &rarr; 140 mm
            </div>
          </div>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
            gusset ? 'bg-sky-500/20 text-sky-300' : 'bg-slate-800 text-slate-400'
          }`}
        >
          {gusset ? 'ON' : 'OFF'}
        </span>
      </button>

      {/* 4 Live Readouts */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-lg border border-slate-800 bg-[#0B1220] p-3">
          <div className="text-[11px] text-slate-400">Von Mises Stress (&sigma;VM)</div>
          <div className="mt-1 font-mono text-base font-bold text-slate-100">
            {metrics.vonMisesMPa.toFixed(1)}{' '}
            <span className="text-xs font-normal text-slate-400">MPa</span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0B1220] p-3">
          <div className="text-[11px] text-slate-400">Deflection (&delta;)</div>
          <div
            className={`mt-1 font-mono text-base font-bold ${
              metrics.deflectionPass ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {metrics.deflectionMm.toFixed(2)}{' '}
            <span className="text-xs font-normal text-slate-400">mm</span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0B1220] p-3">
          <div className="text-[11px] text-slate-400">Factor of Safety (FoS)</div>
          <div
            className={`mt-1 font-mono text-base font-bold ${
              metrics.fosPass ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {Number.isFinite(metrics.fos) ? metrics.fos.toFixed(2) : '∞'}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0B1220] p-3">
          <div className="text-[11px] text-slate-400">Bracket Mass</div>
          <div className="mt-1 font-mono text-base font-bold text-slate-100">
            {metrics.massKg.toFixed(2)}{' '}
            <span className="text-xs font-normal text-slate-400">kg</span>
          </div>
        </div>
      </div>
    </section>
  );
}
