import React from 'react';
import type { CampusScenario } from '../types/telemetry';

export const ORBIT_RING_STEP = 1;

interface AmbientOrbGaugeProps {
  campusIndex: number;
  status: string;
  scenario: CampusScenario;
}

/**
 * Refined, Apple/Google-inspired luminous radial gauge with a calm breathing halo.
 */
export const AmbientOrbGauge: React.FC<AmbientOrbGaugeProps> = ({
  campusIndex,
  status,
  scenario,
}) => {
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (campusIndex / 100) * circumference;

  const haloGradient =
    scenario === 'monsoon'
      ? 'from-sky-300/45 via-cyan-200/30 to-indigo-200/25'
      : scenario === 'peak'
        ? 'from-amber-300/45 via-orange-200/30 to-rose-200/20'
        : 'from-emerald-300/45 via-teal-200/30 to-sky-200/25';

  const strokeColor =
    scenario === 'monsoon'
      ? '#0ea5e9'
      : scenario === 'peak'
        ? '#f59e0b'
        : '#10b981';

  return (
    <div className="relative flex items-center justify-center py-2 select-none">
      {/* Breathing soft ambient aura */}
      <div
        className={`animate-breathe absolute w-44 h-44 rounded-full bg-gradient-to-tr ${haloGradient} blur-2xl pointer-events-none transition-colors duration-700`}
      />

      {/* Luminous glass ring */}
      <div className="relative w-40 h-40 rounded-full bg-white/65 backdrop-blur-xl border border-white/90 shadow-[0_12px_36px_-10px_rgba(15,23,42,0.08)] flex items-center justify-center">
        <svg
          width="156"
          height="156"
          viewBox="0 0 156 156"
          className="absolute inset-0 m-auto -rotate-90"
        >
          {/* Track */}
          <circle
            cx="78"
            cy="78"
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.16)"
            strokeWidth="7"
          />
          {/* Progress */}
          <circle
            cx="78"
            cy="78"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Subtle orbiting indicator dot */}
        <svg
          width="156"
          height="156"
          viewBox="0 0 156 156"
          className="absolute inset-0 m-auto animate-orbit pointer-events-none"
        >
          <circle cx="78" cy="14" r="3" fill={strokeColor} fillOpacity="0.65" />
        </svg>

        {/* Center Score */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Index
          </span>
          <span className="text-4xl font-bold tracking-tight text-slate-900 tabular-nums leading-none mt-0.5">
            {campusIndex}
          </span>
          <span className="mt-1.5 text-[11px] font-semibold text-slate-600 bg-slate-900/[0.045] px-2.5 py-0.5 rounded-full">
            {status}
          </span>
        </div>
      </div>
    </div>
  );
};
