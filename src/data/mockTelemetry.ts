import type { CampusScenario, CampusTelemetry, DashboardLinkConfig } from '../types/telemetry';

export const POLL_JITTER_FLOOR = 0;

export const DEFAULT_DASHBOARD_LINKS: DashboardLinkConfig[] = [
  {
    id: 'air',
    label: 'Air Quality',
    shortLabel: 'Air Quality',
    url: 'https://campus-iot.example.com/air-quality',
    accentColor: 'emerald',
  },
  {
    id: 'water',
    label: 'Water Tank',
    shortLabel: 'Water Tank',
    url: 'https://campus-iot.example.com/water-tank',
    accentColor: 'sky',
  },
  {
    id: 'rainwater',
    label: 'Rainwater',
    shortLabel: 'Rainwater',
    url: 'https://campus-iot.example.com/rainwater',
    accentColor: 'indigo',
  },
  {
    id: 'weather',
    label: 'Weather',
    shortLabel: 'Weather',
    url: 'https://campus-iot.example.com/weather',
    accentColor: 'amber',
  },
  {
    id: 'solar',
    label: 'Solar',
    shortLabel: 'Solar',
    url: 'https://campus-iot.example.com/solar',
    accentColor: 'orange',
  },
];

const SCENARIO_PRESETS: Record<CampusScenario, Omit<CampusTelemetry, 'lastUpdated'>> = {
  optimal: {
    campusIndex: 93,
    campusStatus: 'Optimal',
    activeNodes: 24,
    totalNodes: 24,
    solarOffsetPercent: 86,
    airQuality: {
      aqi: 32,
      status: 'Good',
      pm25: 7.8,
      pm10: 18.4,
      temp: 24.4,
      humidity: 51,
      history: [38, 36, 35, 34, 33, 31, 32, 30, 31, 32],
    },
    weather: {
      temp: 26,
      feelsLike: 27,
      condition: 'partly-cloudy',
      conditionLabel: 'Partly Cloudy',
      humidity: 52,
      windSpeed: 11,
      windDir: 'NW',
      uvIndex: 4,
      uvLabel: 'Moderate',
      pressure: 1015,
    },
    waterTank: {
      levelPercent: 81,
      volumeLiters: 16200,
      capacityLiters: 20000,
      pumpStatus: 'Auto • Standby',
      tdsPpm: 138,
      inflowLpm: 14,
    },
    rainwater: {
      rainfallMmHr: 0.0,
      tankPercent: 0,
      storedLiters: 0,
      capacityLiters: 10000,
      monthlyYieldLiters: 0,
      filterStatus: 'Clean',
    },
    solar: {
      powerKw: 19.2,
      capacityKw: 24,
      dailyYieldKwh: 96.4,
      efficiencyPercent: 92,
      batteryPercent: 88,
      gridMode: 'Exporting',
      curve: [4, 7, 12, 16, 19, 21, 20, 19.2],
    },
  },
  monsoon: {
    campusIndex: 88,
    campusStatus: 'Balanced',
    activeNodes: 24,
    totalNodes: 24,
    solarOffsetPercent: 54,
    airQuality: {
      aqi: 21,
      status: 'Good',
      pm25: 4.9,
      pm10: 11.2,
      temp: 21.8,
      humidity: 82,
      history: [34, 30, 27, 25, 24, 22, 21, 20, 21, 21],
    },
    weather: {
      temp: 22,
      feelsLike: 23,
      condition: 'rainy',
      conditionLabel: 'Light Rain',
      humidity: 84,
      windSpeed: 18,
      windDir: 'SW',
      uvIndex: 1,
      uvLabel: 'Low',
      pressure: 1006,
    },
    waterTank: {
      levelPercent: 92,
      volumeLiters: 18400,
      capacityLiters: 20000,
      pumpStatus: 'Auto • Standby',
      tdsPpm: 124,
      inflowLpm: 28,
    },
    rainwater: {
      rainfallMmHr: 12.6,
      tankPercent: 89,
      storedLiters: 8900,
      capacityLiters: 10000,
      monthlyYieldLiters: 3860,
      filterStatus: 'Active Flow',
    },
    solar: {
      powerKw: 7.4,
      capacityKw: 24,
      dailyYieldKwh: 41.2,
      efficiencyPercent: 74,
      batteryPercent: 71,
      gridMode: 'Balanced',
      curve: [2, 4, 6, 8, 9, 8, 7.6, 7.4],
    },
  },
  peak: {
    campusIndex: 79,
    campusStatus: 'High Load',
    activeNodes: 24,
    totalNodes: 24,
    solarOffsetPercent: 94,
    airQuality: {
      aqi: 68,
      status: 'Moderate',
      pm25: 19.4,
      pm10: 42.1,
      temp: 32.1,
      humidity: 36,
      history: [52, 55, 58, 61, 63, 65, 66, 68, 67, 68],
    },
    weather: {
      temp: 33,
      feelsLike: 35,
      condition: 'sunny',
      conditionLabel: 'Clear & Sunny',
      humidity: 35,
      windSpeed: 8,
      windDir: 'E',
      uvIndex: 8,
      uvLabel: 'Very High',
      pressure: 1012,
    },
    waterTank: {
      levelPercent: 62,
      volumeLiters: 12400,
      capacityLiters: 20000,
      pumpStatus: 'Active • Filling',
      tdsPpm: 152,
      inflowLpm: 36,
    },
    rainwater: {
      rainfallMmHr: 0.0,
      tankPercent: 48,
      storedLiters: 4800,
      capacityLiters: 10000,
      monthlyYieldLiters: 1120,
      filterStatus: 'Clean',
    },
    solar: {
      powerKw: 22.8,
      capacityKw: 24,
      dailyYieldKwh: 118.5,
      efficiencyPercent: 96,
      batteryPercent: 95,
      gridMode: 'Charging',
      curve: [5, 10, 15, 19, 21, 22.4, 23, 22.8],
    },
  },
};

function jitter(val: number, delta: number, decimals = 1): number {
  const next = val + (Math.random() * 2 - 1) * delta;
  const factor = Math.pow(10, decimals);
  return Math.round(next * factor) / factor;
}

export function createTelemetrySnapshot(scenario: CampusScenario): CampusTelemetry {
  const base = SCENARIO_PRESETS[scenario];
  return {
    ...base,
    lastUpdated: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  };
}

export function tickTelemetry(
  prev: CampusTelemetry,
  scenario: CampusScenario
): CampusTelemetry {
  const base = SCENARIO_PRESETS[scenario];
  const nextAqi = Math.max(12, Math.min(140, Math.round(jitter(base.airQuality.aqi, 2, 0))));
  const nextPower = Math.max(1, Math.min(base.solar.capacityKw, jitter(base.solar.powerKw, 0.5, 1)));
  const nextRain =
    base.rainwater.rainfallMmHr > 0
      ? Math.max(0.5, jitter(base.rainwater.rainfallMmHr, 0.8, 1))
      : 0;

  return {
    ...prev,
    airQuality: {
      ...prev.airQuality,
      aqi: nextAqi,
      pm25: Math.max(2, jitter(base.airQuality.pm25, 0.4, 1)),
      pm10: Math.max(5, jitter(base.airQuality.pm10, 0.8, 1)),
      temp: jitter(base.airQuality.temp, 0.2, 1),
      humidity: Math.round(jitter(base.airQuality.humidity, 1, 0)),
      history: [...prev.airQuality.history.slice(1), nextAqi],
    },
    weather: {
      ...prev.weather,
      windSpeed: Math.max(2, Math.round(jitter(base.weather.windSpeed, 1, 0))),
    },
    waterTank: {
      ...prev.waterTank,
      tdsPpm: Math.round(jitter(base.waterTank.tdsPpm, 2, 0)),
    },
    rainwater: {
      ...prev.rainwater,
      rainfallMmHr: nextRain,
    },
    solar: {
      ...prev.solar,
      powerKw: nextPower,
      dailyYieldKwh: Math.round((prev.solar.dailyYieldKwh + 0.02) * 10) / 10,
      curve: [...prev.solar.curve.slice(1), nextPower],
    },
    lastUpdated: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  };
}
