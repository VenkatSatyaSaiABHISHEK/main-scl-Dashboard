import React from 'react';
import {
  Wind,
  Droplets,
  CloudRain,
  SunMedium,
  Thermometer,
  ArrowUpRight,
} from 'lucide-react';
import type {
  AirQualityData,
  WeatherData,
  WaterTankData,
  RainwaterData,
  SolarData,
} from '../types/telemetry';
import { GoogleWeatherIcon } from './GoogleWeatherIcon';

export const CARD_ELEVATION_TIER = 2;

const ComingSoonPill: React.FC = () => (
  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-900/[0.05] text-slate-500">
    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
    Will be added soon
  </span>
);

const NoDataPill: React.FC = () => (
  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/12 text-amber-700">
    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
    No data receiving right now
  </span>
);

/** Ultra-clean, minimal SVG sparkline */
const CleanSparkline: React.FC<{
  values: number[];
  stroke: string;
  fillId: string;
}> = ({ values, stroke, fillId }) => {
  if (values.length < 2) return null;
  const min = Math.min(...values) * 0.92;
  const max = Math.max(...values) * 1.08 || 1;
  const w = 140;
  const h = 40;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - ((v - min) / (max - min || 1)) * (h - 8) - 4;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const linePath = `M ${pts.join(' L ')}`;
  const areaPath = `${linePath} L ${w},${h} L 0,${h} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-10 overflow-visible" preserveAspectRatio="none">
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.2" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${fillId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const CardHeader: React.FC<{
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  subtitle: string;
  url: string | null;
  onMaintenance?: (title: string) => void;
  badge?: React.ReactNode;
}> = ({ icon, iconBg, title, subtitle, url, onMaintenance, badge }) => (
  <div className="flex items-start justify-between gap-2 min-w-0">
    <div className="flex items-center gap-2.5 min-w-0">
      <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-2xl flex items-center justify-center shrink-0 ${iconBg}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-slate-900 leading-tight truncate">{title}</h2>
        <p className="text-[11px] text-slate-400 font-medium mt-0.5 truncate">{subtitle}</p>
      </div>
    </div>
    <div className="flex items-center gap-1.5 shrink-0">
      {badge}
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          title={`Open ${title}`}
          className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-900/[0.05] transition-colors"
        >
          <ArrowUpRight className="w-4 h-4" />
        </a>
      ) : (
        <button
          type="button"
          onClick={() => onMaintenance?.(title)}
          title={`Open ${title}`}
          className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-900/[0.05] transition-colors cursor-pointer"
        >
          <ArrowUpRight className="w-4 h-4" />
        </button>
      )}
    </div>
  </div>
);

export const WeatherCard: React.FC<{
  data: WeatherData;
  url: string | null;
  onMaintenance?: (title: string) => void;
  comingSoon?: boolean;
  noData?: boolean;
}> = ({ data, url, onMaintenance, comingSoon, noData }) => {
  return (
    <div className="glass-card rounded-[28px] p-5 xl:p-6 flex flex-col justify-between h-full min-h-0">
      <CardHeader
        icon={<Thermometer className="w-4 h-4 text-amber-600" strokeWidth={2.2} />}
        iconBg="bg-amber-500/10"
        title="Weather"
        subtitle={
          comingSoon
            ? 'Will be added soon'
            : noData
              ? 'No data receiving right now'
              : data.conditionLabel
        }
        url={url}
        onMaintenance={onMaintenance}
        badge={
          comingSoon ? (
            <ComingSoonPill />
          ) : noData ? (
            <NoDataPill />
          ) : (
            <span className="text-[11px] font-medium text-slate-500 tabular-nums">
              {data.pressure} hPa
            </span>
          )
        }
      />

      {/* Google-Weather-Style Hero + 2-Day Forecast (visible on mobile & laptop) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 my-1.5 min-w-0">
        <div className="flex items-center gap-3.5 min-w-0">
          <GoogleWeatherIcon condition={data.condition} size={56} />
          <div className="min-w-0">
            <div className="flex items-start">
              <span className="text-3xl sm:text-4xl xl:text-[42px] font-semibold tracking-tight text-slate-900 tabular-nums leading-none">
                {data.temp}
              </span>
              <span className="text-lg sm:text-xl font-medium text-slate-400 ml-0.5">°C</span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-1 truncate">
              Feels like <span className="text-slate-700 font-semibold tabular-nums">{data.feelsLike}°</span>
            </p>
          </div>
        </div>

        {data.forecast && data.forecast.length > 0 && !comingSoon && !noData && (
          <div className="grid grid-cols-2 sm:flex sm:flex-col gap-1.5 min-w-0">
            {data.forecast.map((day) => (
              <div
                key={day.label}
                className="inline-flex items-center justify-between sm:justify-end gap-2 text-[11px] bg-slate-900/[0.035] px-2.5 py-1 rounded-xl min-w-0"
              >
                <span className="font-medium text-slate-500 truncate">{day.label}</span>
                <span className="font-semibold text-slate-800 shrink-0">{day.summary}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Clean Editorial Metric Row */}
      <div className="grid grid-cols-3 gap-3 pt-3.5 border-t border-slate-900/[0.06]">
        <div>
          <span className="block text-[11px] text-slate-400 font-medium">Wind</span>
          <span className="text-sm font-semibold text-slate-800 tabular-nums">
            {data.windSpeed} km/h <span className="text-xs text-slate-400 font-normal">{data.windDir}</span>
          </span>
        </div>
        <div>
          <span className="block text-[11px] text-slate-400 font-medium">Humidity</span>
          <span className="text-sm font-semibold text-slate-800 tabular-nums">{data.humidity}%</span>
        </div>
        <div>
          <span className="block text-[11px] text-slate-400 font-medium">UV Index</span>
          <span className="text-sm font-semibold text-slate-800 tabular-nums">
            {data.uvIndex} <span className="text-xs text-slate-400 font-normal">{data.uvLabel}</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export const AirQualityCard: React.FC<{
  data: AirQualityData;
  url: string | null;
  onMaintenance?: (title: string) => void;
  comingSoon?: boolean;
  noData?: boolean;
}> = ({ data, url, onMaintenance, comingSoon, noData }) => {
  const isGood = data.status === 'Good';
  const aqiPct = Math.min(100, Math.round((data.aqi / 150) * 100));

  return (
    <div className="glass-card rounded-[28px] p-5 xl:p-6 flex flex-col justify-between h-full min-h-0">
      <CardHeader
        icon={<Wind className="w-4 h-4 text-emerald-600" strokeWidth={2.2} />}
        iconBg="bg-emerald-500/10"
        title="Air Quality"
        subtitle={
          comingSoon
            ? 'Will be added soon'
            : noData
              ? 'No data receiving right now'
              : 'Campus Ambient'
        }
        url={url}
        onMaintenance={onMaintenance}
        badge={
          comingSoon ? (
            <ComingSoonPill />
          ) : noData ? (
            <NoDataPill />
          ) : (
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                isGood ? 'bg-emerald-500/10 text-emerald-700' : 'bg-amber-500/10 text-amber-700'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isGood ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              {data.status}
            </span>
          )
        }
      />

      <div className="flex items-end justify-between gap-4 my-2">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl xl:text-[36px] font-semibold tracking-tight text-slate-900 tabular-nums leading-none">
              {data.aqi}
            </span>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              AQI
            </span>
          </div>
          <div className="mt-3 w-24 h-1.5 rounded-full bg-slate-900/[0.06] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500"
              style={{ width: `${aqiPct}%` }}
            />
          </div>
        </div>
        <div className="w-28">
          <CleanSparkline values={data.history} stroke="#10b981" fillId="aqiGrad" />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 pt-3 border-t border-slate-900/[0.06]">
        <div>
          <span className="block text-[10.5px] text-slate-400 font-medium">PM2.5</span>
          <span className="text-xs font-semibold text-slate-800 tabular-nums">{data.pm25} µg</span>
        </div>
        <div>
          <span className="block text-[10.5px] text-slate-400 font-medium">PM10</span>
          <span className="text-xs font-semibold text-slate-800 tabular-nums">{data.pm10} µg</span>
        </div>
        <div>
          <span className="block text-[10.5px] text-slate-400 font-medium">Temp</span>
          <span className="text-xs font-semibold text-slate-800 tabular-nums">{data.temp}°C</span>
        </div>
        <div>
          <span className="block text-[10.5px] text-slate-400 font-medium">Hum</span>
          <span className="text-xs font-semibold text-slate-800 tabular-nums">{data.humidity}%</span>
        </div>
      </div>
    </div>
  );
};

export const WaterTankCard: React.FC<{
  data: WaterTankData;
  url: string | null;
  onMaintenance?: (title: string) => void;
  comingSoon?: boolean;
  noData?: boolean;
}> = ({ data, url, onMaintenance, comingSoon, noData }) => {
  const isFilling = data.pumpStatus.includes('Filling');

  return (
    <div className="glass-card rounded-[28px] p-5 xl:p-6 flex flex-col justify-between h-full min-h-0">
      <CardHeader
        icon={<Droplets className="w-4 h-4 text-sky-600" strokeWidth={2.2} />}
        iconBg="bg-sky-500/10"
        title="Water Tank"
        subtitle={
          comingSoon
            ? 'Will be added soon'
            : noData
              ? 'No data receiving right now'
              : 'Overhead Reserve'
        }
        url={url}
        onMaintenance={onMaintenance}
        badge={
          comingSoon ? (
            <ComingSoonPill />
          ) : noData ? (
            <NoDataPill />
          ) : (
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                isFilling ? 'bg-sky-500/12 text-sky-700' : 'bg-slate-900/[0.045] text-slate-600'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isFilling ? 'bg-sky-500 animate-pulse' : 'bg-sky-400'
                }`}
              />
              {isFilling ? 'Filling' : 'Standby'}
            </span>
          )
        }
      />

      {/* Sculptural Frosted Glass Liquid Capsule + Readout */}
      <div className="flex items-center gap-4 my-1.5">
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Frosted Glass Capsule */}
          <div className="relative w-11 h-[88px] rounded-full bg-gradient-to-b from-slate-100/90 to-slate-200/60 border border-white shadow-[inset_0_2px_6px_rgba(15,23,42,0.08),0_4px_12px_rgba(14,165,233,0.12)] overflow-hidden">
            {/* Animated Liquid Fill */}
            <div
              className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-sky-600 via-sky-500 to-cyan-400 transition-all duration-700"
              style={{ height: `${data.levelPercent}%` }}
            >
              {/* Dual-layer smooth wave surface */}
              <svg
                viewBox="0 0 120 12"
                className="w-[200%] h-2.5 -mt-1.5 animate-wave text-cyan-200/75 fill-current"
                preserveAspectRatio="none"
              >
                <path d="M0,6 C15,12 30,0 45,6 C60,12 75,0 90,6 C105,12 120,0 120,6 L120,12 L0,12 Z" />
              </svg>
            </div>
            {/* Specular Glass Highlight */}
            <div className="pointer-events-none absolute top-2 bottom-2 left-1.5 w-1.5 rounded-full bg-gradient-to-b from-white/75 via-white/30 to-white/10" />
          </div>

          {/* Subtle Level Scale Ticks */}
          <div className="flex flex-col justify-between h-[66px] py-0.5 text-[9px] font-medium text-slate-300 select-none">
            <span className="w-1.5 h-px bg-slate-300/80 block" />
            <span className="w-2.5 h-px bg-slate-300 block" />
            <span className="w-1.5 h-px bg-slate-300/80 block" />
          </div>
        </div>

        <div>
          <div className="flex items-baseline gap-0.5">
            <span className="text-3xl xl:text-[36px] font-semibold tracking-tight text-slate-900 tabular-nums leading-none">
              {data.levelPercent}
            </span>
            <span className="text-base font-medium text-slate-400">%</span>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1.5 tabular-nums">
            {(data.volumeLiters / 1000).toFixed(1)}k <span className="text-slate-400">/ {(data.capacityLiters / 1000).toFixed(0)}k L</span>
          </p>
          <p className="text-[11px] font-medium text-sky-700/90 mt-0.5">{data.pumpStatus}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-900/[0.06]">
        <div>
          <span className="block text-[11px] text-slate-400 font-medium">TDS Quality</span>
          <span className="text-sm font-semibold text-slate-800 tabular-nums">{data.tdsPpm} ppm</span>
        </div>
        <div>
          <span className="block text-[11px] text-slate-400 font-medium">Inflow</span>
          <span className="text-sm font-semibold text-slate-800 tabular-nums">{data.inflowLpm} L/min</span>
        </div>
      </div>
    </div>
  );
};

export const RainwaterCard: React.FC<{
  data: RainwaterData;
  url: string | null;
  onMaintenance?: (title: string) => void;
  comingSoon?: boolean;
  noData?: boolean;
}> = ({ data, url, onMaintenance, comingSoon, noData }) => {
  const isDryTwoMonths = !comingSoon && !noData && data.rainfallMmHr === 0 && data.monthlyYieldLiters === 0;

  return (
    <div className="glass-card rounded-[24px] sm:rounded-[28px] p-4 sm:p-5 xl:p-6 flex flex-col justify-between h-full min-h-0">
      <CardHeader
        icon={<CloudRain className="w-4 h-4 text-indigo-600" strokeWidth={2.2} />}
        iconBg="bg-indigo-500/10"
        title="Rainwater"
        subtitle={
          comingSoon
            ? 'Will be added soon'
            : noData
              ? 'No data receiving right now'
              : isDryTwoMonths
                ? 'No rain (past 2 months)'
                : 'Harvesting Sump'
        }
        url={url}
        onMaintenance={onMaintenance}
        badge={comingSoon ? <ComingSoonPill /> : noData ? <NoDataPill /> : undefined}
      />

      <div className="my-2">
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl sm:text-3xl xl:text-[34px] font-semibold tracking-tight text-slate-900 tabular-nums leading-none">
            {isDryTwoMonths ? '00' : data.rainfallMmHr.toFixed(1)}
          </span>
          <span className="text-xs font-medium text-slate-400">mm/hr</span>
        </div>

        <div className="mt-3.5">
          <div className="flex items-center justify-between text-[11px] mb-1.5">
            <span className="text-slate-400 font-medium">Sump Level</span>
            <span className="font-semibold text-slate-700 tabular-nums">{data.tankPercent}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-900/[0.06] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-sky-400 transition-all duration-700"
              style={{ width: `${data.tankPercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-900/[0.06]">
        <div>
          <span className="block text-[11px] text-slate-400 font-medium">Stored</span>
          <span className="text-sm font-semibold text-slate-800 tabular-nums">
            {data.storedLiters === 0 ? '00 L' : `${(data.storedLiters / 1000).toFixed(1)}k L`}
          </span>
        </div>
        <div>
          <span className="block text-[11px] text-slate-400 font-medium">Month Yield</span>
          <span className="text-sm font-semibold text-slate-800 tabular-nums">
            {data.monthlyYieldLiters === 0 ? '00 L' : `${data.monthlyYieldLiters.toLocaleString()} L`}
          </span>
        </div>
      </div>
    </div>
  );
};

export const SolarCard: React.FC<{
  data: SolarData;
  url: string | null;
  onMaintenance?: (title: string) => void;
  comingSoon?: boolean;
  noData?: boolean;
}> = ({ data, url, onMaintenance, comingSoon, noData }) => {
  return (
    <div className="glass-card rounded-[28px] p-5 xl:p-6 flex flex-col justify-between h-full min-h-0">
      <CardHeader
        icon={<SunMedium className="w-4 h-4 text-orange-500" strokeWidth={2.2} />}
        iconBg="bg-orange-500/10"
        title="Solar Grid"
        subtitle={
          comingSoon
            ? 'Will be added soon'
            : noData
              ? 'No data receiving right now'
              : 'Rooftop Array'
        }
        url={url}
        onMaintenance={onMaintenance}
        badge={comingSoon ? <ComingSoonPill /> : noData ? <NoDataPill /> : undefined}
      />

      <div className="flex items-end justify-between gap-3 my-2">
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl xl:text-[34px] font-semibold tracking-tight text-slate-900 tabular-nums leading-none">
              {data.powerKw.toFixed(1)}
            </span>
            <span className="text-xs font-medium text-slate-400">kW</span>
          </div>
          <p className="text-[11px] font-medium text-emerald-700 mt-1.5">
            {data.efficiencyPercent}% eff • {data.gridMode}
          </p>
        </div>
        <div className="w-24">
          <CleanSparkline values={data.curve} stroke="#f97316" fillId="solarGrad" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-900/[0.06]">
        <div>
          <span className="block text-[11px] text-slate-400 font-medium">Today Yield</span>
          <span className="text-sm font-semibold text-slate-800 tabular-nums">{data.dailyYieldKwh} kWh</span>
        </div>
        <div>
          <span className="block text-[11px] text-slate-400 font-medium">Battery</span>
          <span className="text-sm font-semibold text-slate-800 tabular-nums">{data.batteryPercent}%</span>
        </div>
      </div>
    </div>
  );
};
