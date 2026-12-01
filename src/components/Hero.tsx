import { Volume2, VolumeX, Anchor } from 'lucide-react';
import { APP_CONFIG } from '../config';

interface HeroProps {
  muted: boolean;
  onToggleMute: () => void;
}

export function Hero({ muted, onToggleMute }: HeroProps) {
  return (
    <header className="border-b border-slate-800 bg-[#0F172A]/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold tracking-wide text-amber-400">
              <Anchor className="h-3.5 w-3.5" />
              {APP_CONFIG.course} &bull; {APP_CONFIG.group}
            </span>
            <span className="text-xs text-slate-400">
              Targets: FoS &ge; {APP_CONFIG.targets.minFoS.toFixed(1)} &amp; Deflection &le;{' '}
              {APP_CONFIG.targets.maxDeflectionMm.toFixed(1)} mm
            </span>
          </div>
          <h1 className="text-lg font-bold tracking-tight text-slate-100 sm:text-xl">
            {APP_CONFIG.appName}
          </h1>
          <p className="max-w-3xl text-xs text-slate-400 sm:text-sm">
            {APP_CONFIG.projectTitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
          <div className="flex flex-wrap gap-2">
            {APP_CONFIG.team.map((member) => (
              <div
                key={member.id}
                className="rounded-lg border border-slate-800 bg-[#0B1220] px-2.5 py-1.5 text-[11px] leading-tight"
              >
                <div className="font-semibold text-amber-400">
                  {member.slot} &bull; {member.role}
                </div>
                <div className="text-slate-200">{member.name}</div>
                <div className="font-mono text-[10px] text-slate-400">{member.id}</div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute alarm audio' : 'Mute alarm audio'}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
              muted
                ? 'border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                : 'border-amber-500/50 bg-amber-600/20 text-amber-300 hover:bg-amber-600/30'
            }`}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span>{muted ? 'Muted' : 'Alarm Audio On'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
