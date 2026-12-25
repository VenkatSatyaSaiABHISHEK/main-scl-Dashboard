import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  CloudRain,
  Droplets,
  HeartPulse,
  Info,
  MapPin,
  SunMedium,
  Thermometer,
  Wind,
  Wrench,
  X,
} from 'lucide-react';
import type {
  CampusScenario,
  CampusTelemetry,
  SensorBlockConfig,
  SensorBlockId,
} from './types/telemetry';
import {
  createTelemetrySnapshot,
  tickTelemetry,
} from './data/mockTelemetry';
import { applyBlockOverrides } from './data/apiMapper';
import { CAMPUS_DOCK_LINKS, type DockItemConfig, type DockModuleId } from './config/campusConfig';
import { LottieMascot } from './components/LottieMascot';
import { AmbientOrbGauge } from './components/AmbientOrbGauge';
import { DashboardSkeleton } from './components/DashboardSkeleton';
import {
  AirQualityCard,
  RainwaterCard,
  SolarCard,
  WaterTankCard,
  WeatherCard,
} from './components/SensorCards';

const FALLBACK_LIVE_BLOCKS: SensorBlockConfig[] = [
  {
    id: 'air',
    label: 'Air Quality',
    mode: 'live',
    api_url: 'https://air.kietscl.tech/api/r/d9cb957b7cc6f6c02b43138bbef689466dc2104595c119c6',
    website_url: 'https://air.kietscl.tech',
    last_payload: null,
    last_fetched_at: null,
  },
  {
    id: 'water',
    label: 'Water Tank',
    mode: 'demo',
    api_url: '',
    website_url: '',
    last_payload: null,
    last_fetched_at: null,
  },
  {
    id: 'rainwater',
    label: 'Rainwater',
    mode: 'demo',
    api_url: '',
    website_url: '',
    last_payload: null,
    last_fetched_at: null,
  },
  {
    id: 'solar',
    label: 'Solar Grid',
    mode: 'demo',
    api_url: '',
    website_url: '',
    last_payload: null,
    last_fetched_at: null,
  },
  {
    id: 'weather',
    label: 'Weather',
    mode: 'live',
    api_url:
      'https://api.open-meteo.com/v1/forecast?latitude=16.9891&longitude=82.2475&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,precipitation&hourly=uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=3',
    website_url: 'https://open-meteo.com/',
    last_payload: null,
    last_fetched_at: null,
  },
];

export function App() {
  const [scenario, setScenario] = useState<CampusScenario>('optimal');
  const [telemetry, setTelemetry] = useState<CampusTelemetry>(() =>
    createTelemetrySnapshot('optimal')
  );
  const [blocks, setBlocks] = useState<SensorBlockConfig[]>(FALLBACK_LIVE_BLOCKS);
  const blocksRef = useRef<SensorBlockConfig[]>(FALLBACK_LIVE_BLOCKS);
  const useDirectFetchRef = useRef(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isCollegeViewOpen, setIsCollegeViewOpen] = useState(false);
  const [isIndexInfoOpen, setIsIndexInfoOpen] = useState(false);
  const [maintenanceTarget, setMaintenanceTarget] = useState<{
    title: string;
    description: string;
  } | null>(null);

  // Load persisted blocks from local SQLite API, or fall back to direct browser fetch on Vercel
  const loadBlocks = useCallback(async () => {
    try {
      const res = await fetch('/api/blocks');
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const json = (await res.json()) as { blocks: SensorBlockConfig[] };
        const nextBlocks = json.blocks || [];
        useDirectFetchRef.current = false;
        blocksRef.current = nextBlocks;
        setBlocks(nextBlocks);
        return;
      }
    } catch {
      // fall through to direct browser fetch
    }
    useDirectFetchRef.current = true;
  }, []);

  const handleScenarioChange = (next: CampusScenario) => {
    setScenario(next);
    setTelemetry(createTelemetrySnapshot(next));
  };

  // Simulated tick for demo blocks
  useEffect(() => {
    const timer = setInterval(() => {
      setTelemetry((prev) => tickTelemetry(prev, scenario));
    }, 3000);
    return () => clearInterval(timer);
  }, [scenario]);

  // Automatic steady 10s polling for all live API blocks (local SQLite proxy OR direct CORS fetch on Vercel)
  useEffect(() => {
    let active = true;
    const pollAll = async () => {
      const liveBlocks = blocksRef.current.filter(
        (b) => b.mode === 'live' && b.api_url.trim()
      );
      if (liveBlocks.length === 0) {
        if (active) setIsInitialLoading(false);
        return;
      }

      if (useDirectFetchRef.current) {
        const updated = await Promise.all(
          blocksRef.current.map(async (b) => {
            if (b.mode !== 'live' || !b.api_url.trim()) return b;
            try {
              const res = await fetch(b.api_url);
              if (!res.ok) return b;
              const payload = (await res.json()) as Record<string, unknown>;
              return {
                ...b,
                last_payload: payload,
                last_fetched_at: new Date().toISOString(),
              };
            } catch {
              return b;
            }
          })
        );
        blocksRef.current = updated;
        if (active) {
          setBlocks(updated);
          setIsInitialLoading(false);
        }
        return;
      }

      await Promise.all(
        liveBlocks.map((b) =>
          fetch(`/api/blocks/${b.id}/fetch`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ api_url: b.api_url }),
          }).catch(() => null)
        )
      );
      await loadBlocks();
      if (active) setIsInitialLoading(false);
    };

    const init = async () => {
      await loadBlocks();
      await pollAll();
    };

    init();
    const safetyTimer = setTimeout(() => {
      if (active) setIsInitialLoading(false);
    }, 2500);
    const intervalTimer = setInterval(pollAll, 10000);
    return () => {
      active = false;
      clearTimeout(safetyTimer);
      clearInterval(intervalTimer);
    };
  }, [loadBlocks]);

  const effectiveTelemetry = useMemo(
    () => applyBlockOverrides(telemetry, blocks),
    [telemetry, blocks]
  );

  const isComingSoon = (id: SensorBlockId) =>
    blocks.find((b) => b.id === id)?.mode === 'coming_soon';

  const isNoData = (id: SensorBlockId) => {
    const b = blocks.find((item) => item.id === id);
    return Boolean(b && b.mode === 'live' && !b.last_payload);
  };

  const getUrl = (id: DockModuleId): string | null =>
    CAMPUS_DOCK_LINKS.find((item) => item.id === id)?.url ?? null;

  const openMaintenance = (title: string, description?: string) => {
    const found = CAMPUS_DOCK_LINKS.find(
      (item) => item.label.toLowerCase() === title.toLowerCase() || item.id === title.toLowerCase()
    );
    setMaintenanceTarget({
      title,
      description:
        description ||
        found?.description ||
        'This campus module is currently undergoing scheduled server maintenance.',
    });
  };

  const dockIcons: Record<DockModuleId, React.ReactNode> = {
    air: <Wind className="w-4 h-4 text-emerald-600" strokeWidth={2.1} />,
    water: <Droplets className="w-4 h-4 text-sky-600" strokeWidth={2.1} />,
    rainwater: <CloudRain className="w-4 h-4 text-indigo-600" strokeWidth={2.1} />,
    weather: <Thermometer className="w-4 h-4 text-amber-600" strokeWidth={2.1} />,
    solar: <SunMedium className="w-4 h-4 text-orange-500" strokeWidth={2.1} />,
    healthcare: <HeartPulse className="w-4 h-4 text-rose-500" strokeWidth={2.1} />,
  };

  const renderDockItem = (item: DockItemConfig) => {
    const classes =
      'group flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-full hover:bg-slate-900/[0.04] text-slate-700 hover:text-slate-950 transition-all duration-200 cursor-pointer';

    if (item.url) {
      return (
        <a
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
        >
          {dockIcons[item.id]}
          <span className="text-[11.5px] sm:text-xs font-semibold">{item.label}</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
        </a>
      );
    }

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => openMaintenance(item.label, item.description)}
        className={classes}
      >
        {dockIcons[item.id]}
        <span className="text-[11.5px] sm:text-xs font-semibold">{item.label}</span>
        <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
      </button>
    );
  };

  if (isInitialLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="ambient-canvas min-h-screen lg:h-screen lg:overflow-hidden flex flex-col justify-between p-3.5 sm:p-5 xl:p-6 gap-3 xl:gap-4">
      {/* Top Bar: KIET + SmartCity Logos + View Switcher */}
      <header className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 shrink-0 px-0.5">
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <img
              src="/logos/kiet-logo.png"
              alt="KIET Group of Institutions"
              className="h-7 sm:h-8 w-auto object-contain select-none"
            />
            <span className="h-5 sm:h-6 w-px bg-slate-900/12" aria-hidden="true" />
            <img
              src="/logos/smartcity-logo.png"
              alt="KIET Smart City Lab"
              className="h-8 sm:h-9 w-auto object-contain select-none"
            />
          </div>
          <div className="flex items-baseline gap-2 min-w-0">
            <h1 className="text-[15px] sm:text-[17px] font-semibold tracking-tight text-slate-900 truncate">
              KIET SMARTCITY LAB
            </h1>
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Live • {effectiveTelemetry.lastUpdated}
            </span>
          </div>
        </div>

        <div className="glass-dock rounded-full p-1 flex items-center gap-0.5 text-xs font-medium shrink-0">
          <button
            onClick={() => {
              setIsCollegeViewOpen(false);
              handleScenarioChange('optimal');
            }}
            className={`px-3 sm:px-3.5 py-1 rounded-full transition-all cursor-pointer ${
              !isCollegeViewOpen
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Optimal
          </button>
          <button
            onClick={() => setIsCollegeViewOpen(true)}
            className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1 rounded-full transition-all cursor-pointer ${
              isCollegeViewOpen
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <MapPin className="w-3 h-3" />
            College View
          </button>
        </div>
      </header>

      {/* Main Workspace: Either In-Place College View Card or 2-Row Bento Grid */}
      {isCollegeViewOpen ? (
        <main className="flex-1 min-h-[65vh] lg:min-h-0 flex">
          <div className="glass-card rounded-[24px] sm:rounded-[28px] w-full h-full overflow-hidden relative flex flex-col">
            <iframe
              src="/kiet-atlas.html"
              title="KIET Campus — College View"
              className="w-full h-full border-0"
            />
          </div>
        </main>
      ) : (
        <main className="flex-1 min-h-0 flex flex-col gap-3 xl:gap-4">
          {/* Top Row: Wide Campus Overview (7/12) + Weather (5/12) */}
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 xl:gap-4 items-stretch">
            {/* Campus Overview Wide Hero Card */}
            <section className="lg:col-span-7 xl:col-span-8 glass-card rounded-[24px] sm:rounded-[28px] p-4 sm:p-5 xl:p-6 flex flex-col md:flex-row items-center justify-between gap-4 min-h-0 relative">
              {/* Top-Aligned Left Title + Dynamic Index Info Popover + Desktop Lottie */}
              <div className="self-stretch flex flex-col justify-between shrink-0">
                <div className="relative">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    Campus Overview
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <h2 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
                      Sustainability Index
                    </h2>
                    <button
                      type="button"
                      onClick={() => setIsIndexInfoOpen((v) => !v)}
                      aria-label="How Sustainability Index is calculated"
                      className="w-5 h-5 rounded-full bg-slate-900/[0.06] hover:bg-slate-900/[0.12] flex items-center justify-center text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                    >
                      <Info className="w-3 h-3" />
                    </button>
                  </div>

                  {isIndexInfoOpen && (
                    <div className="absolute left-0 top-14 z-30 w-64 sm:w-72 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-xl p-3.5 text-xs text-slate-600">
                      <p className="font-semibold text-slate-900 mb-1">
                        Live Index Calculation
                      </p>
                      <p className="text-[10.5px] text-slate-400 mb-2">
                        Calculated only from active sensors (offline or 00 modules are excluded):
                      </p>
                      <ul className="space-y-1.5 text-[11px]">
                        {(effectiveTelemetry.indexBreakdown || []).map((row) => (
                          <li key={row.label} className="flex items-center justify-between gap-2">
                            <span className="text-slate-600">{row.label}</span>
                            <span className="font-medium text-slate-800 tabular-nums">
                              {row.score !== null ? `${row.score}/100` : row.detail}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Hidden on mobile & tablet; shown cleanly on lg+ desktop */}
                <div className="hidden lg:flex mt-1 items-center justify-start">
                  <LottieMascot className="w-40 h-36 xl:w-48 xl:h-44 pointer-events-none" />
                </div>
              </div>

              {/* Center Luminous Breathing Glass Ring */}
              <div className="flex items-center justify-center shrink-0">
                <AmbientOrbGauge
                  campusIndex={effectiveTelemetry.campusIndex}
                  status={effectiveTelemetry.campusStatus}
                  scenario={scenario}
                />
              </div>

              {/* Right Summary List */}
              <div className="w-full md:w-48 xl:w-60 divide-y divide-slate-900/[0.06] shrink-0">
                <div className="flex items-center justify-between py-2.5 gap-2">
                  <span className="text-xs font-medium text-slate-500">Active Sensors</span>
                  <span className="text-xs font-semibold text-slate-900 tabular-nums">
                    {effectiveTelemetry.activeNodes} / {effectiveTelemetry.totalNodes} Online
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5 gap-2">
                  <span className="text-xs font-medium text-slate-500">Solar Offset</span>
                  <span className="text-xs font-semibold text-slate-900 tabular-nums">
                    {effectiveTelemetry.solarOffsetPercent}% Clean
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2.5 gap-2">
                  <span className="text-xs font-medium text-slate-400">Indoor Air (IAQ)</span>
                  <span className="text-[11px] font-medium text-slate-400">Phase 2</span>
                </div>
              </div>
            </section>

            {/* Weather Card */}
            <div className="lg:col-span-5 xl:col-span-4 min-h-0">
              <WeatherCard
                data={effectiveTelemetry.weather}
                url={getUrl('weather')}
                onMaintenance={(t) => openMaintenance(t)}
                comingSoon={isComingSoon('weather')}
                noData={isNoData('weather')}
              />
            </div>
          </div>

          {/* Bottom Row: 4 Equal Sensor Cards */}
          <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 xl:gap-4 items-stretch">
            <AirQualityCard
              data={effectiveTelemetry.airQuality}
              url={getUrl('air')}
              onMaintenance={(t) => openMaintenance(t)}
              comingSoon={isComingSoon('air')}
              noData={isNoData('air')}
            />
            <WaterTankCard
              data={effectiveTelemetry.waterTank}
              url={getUrl('water')}
              onMaintenance={(t) => openMaintenance(t)}
              comingSoon={isComingSoon('water')}
              noData={isNoData('water')}
            />
            <RainwaterCard
              data={effectiveTelemetry.rainwater}
              url={getUrl('rainwater')}
              onMaintenance={(t) => openMaintenance(t)}
              comingSoon={isComingSoon('rainwater')}
              noData={isNoData('rainwater')}
            />
            <SolarCard
              data={effectiveTelemetry.solar}
              url={getUrl('solar')}
              onMaintenance={(t) => openMaintenance(t)}
              comingSoon={isComingSoon('solar')}
              noData={isNoData('solar')}
            />
          </div>
        </main>
      )}

      {/* Bottom Floating Dock (hidden on College View tab) */}
      {!isCollegeViewOpen && (
        <footer className="shrink-0 flex items-center justify-center">
          <nav
            aria-label="Sensor Dashboards Quick Launch"
            className="glass-dock rounded-2xl sm:rounded-full px-2 py-1.5 flex flex-wrap items-center justify-center gap-1 max-w-full"
          >
            {CAMPUS_DOCK_LINKS.map(renderDockItem)}
          </nav>
        </footer>
      )}

      {/* Server Maintenance Popup for Sub-Dashboards Not Yet Linked */}
      {maintenanceTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 backdrop-blur-xs p-4"
          onClick={() => setMaintenanceTarget(null)}
        >
          <div
            className="glass-card bg-white/95 rounded-[28px] w-full max-w-sm p-6 shadow-2xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setMaintenanceTarget(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-500/12 text-amber-600 flex items-center justify-center mx-auto -mt-2 mb-3">
              <Wrench className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              {maintenanceTarget.title} — Server Maintenance
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              {maintenanceTarget.description}
            </p>
            <p className="text-xs font-medium text-amber-700 bg-amber-500/10 rounded-xl px-3 py-2 mt-3">
              Still under server maintenance. This dashboard will be available soon.
            </p>
            <button
              type="button"
              onClick={() => setMaintenanceTarget(null)}
              className="mt-4 w-full py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
