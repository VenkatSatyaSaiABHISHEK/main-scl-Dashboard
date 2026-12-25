import type {
  AirQualityData,
  CampusTelemetry,
  RainwaterData,
  SensorBlockConfig,
  SolarData,
  WaterTankData,
  WeatherData,
} from '../types/telemetry';

export const MAPPER_CACHE_EPOCH = 0;

function pickNum(obj: Record<string, unknown>, keys: string[], fallback: number): number {
  for (const k of keys) {
    const val = obj[k];
    if (typeof val === 'number' && !Number.isNaN(val)) return val;
    if (typeof val === 'string' && val.trim() !== '' && !Number.isNaN(Number(val))) {
      return Number(val);
    }
  }
  return fallback;
}

function pickStr(obj: Record<string, unknown>, keys: string[], fallback: string): string {
  for (const k of keys) {
    const val = obj[k];
    if (typeof val === 'string' && val.trim() !== '') return val.trim();
  }
  return fallback;
}

export function applyBlockOverrides(
  base: CampusTelemetry,
  blocks: SensorBlockConfig[]
): CampusTelemetry {
  if (!blocks.length) return base;

  const byId = new Map(blocks.map((b) => [b.id, b]));

  // Air Quality
  const airCfg = byId.get('air');
  let airQuality: AirQualityData = base.airQuality;
  if (airCfg?.mode === 'coming_soon' || (airCfg?.mode === 'live' && !airCfg.last_payload)) {
    airQuality = {
      aqi: 0,
      status: 'Good',
      pm25: 0,
      pm10: 0,
      temp: 0,
      humidity: 0,
      history: [0, 0, 0, 0, 0, 0, 0, 0],
    };
  } else if (airCfg?.mode === 'live' && airCfg.last_payload) {
    const p = airCfg.last_payload;
    const aqi = pickNum(p, ['aqi', 'AQI', 'value', 'index'], base.airQuality.aqi);
    let realHistory = [...base.airQuality.history.slice(1), Math.round(aqi)];
    if (Array.isArray(p.history) && p.history.length > 0) {
      const parsed = p.history
        .slice(-10)
        .map((item) =>
          typeof item === 'number'
            ? item
            : item && typeof item === 'object'
              ? pickNum(item as Record<string, unknown>, ['aqi', 'AQI', 'value'], aqi)
              : aqi
        );
      if (parsed.length >= 2) realHistory = parsed.map((n) => Math.round(n));
    }
    airQuality = {
      aqi: Math.round(aqi),
      status: aqi <= 50 ? 'Good' : aqi <= 100 ? 'Moderate' : 'Sensitive',
      pm25: pickNum(p, ['pm25', 'pm2_5', 'PM25'], base.airQuality.pm25),
      pm10: pickNum(p, ['pm10', 'PM10'], base.airQuality.pm10),
      temp: pickNum(p, ['temp', 'temperature', 't'], base.airQuality.temp),
      humidity: Math.round(pickNum(p, ['humidity', 'hum', 'rh'], base.airQuality.humidity)),
      history: realHistory,
    };
  }

  // Water Tank
  const waterCfg = byId.get('water');
  let waterTank: WaterTankData = base.waterTank;
  if (waterCfg?.mode === 'coming_soon' || (waterCfg?.mode === 'live' && !waterCfg.last_payload)) {
    waterTank = {
      levelPercent: 0,
      volumeLiters: 0,
      capacityLiters: 20000,
      pumpStatus: 'Auto • Standby',
      tdsPpm: 0,
      inflowLpm: 0,
    };
  } else if (waterCfg?.mode === 'live' && waterCfg.last_payload) {
    const p = waterCfg.last_payload;
    const level = Math.max(0, Math.min(100, Math.round(pickNum(p, ['levelPercent', 'level', 'percent', 'value'], base.waterTank.levelPercent))));
    const cap = pickNum(p, ['capacityLiters', 'capacity'], base.waterTank.capacityLiters);
    waterTank = {
      levelPercent: level,
      volumeLiters: pickNum(p, ['volumeLiters', 'volume', 'liters'], Math.round((level / 100) * cap)),
      capacityLiters: cap,
      pumpStatus: pickStr(p, ['pumpStatus', 'pump', 'status'], base.waterTank.pumpStatus) as WaterTankData['pumpStatus'],
      tdsPpm: Math.round(pickNum(p, ['tdsPpm', 'tds', 'TDS'], base.waterTank.tdsPpm)),
      inflowLpm: Math.round(pickNum(p, ['inflowLpm', 'inflow', 'flow'], base.waterTank.inflowLpm)),
    };
  }

  // Rainwater
  const rainCfg = byId.get('rainwater');
  let rainwater: RainwaterData = base.rainwater;
  if (rainCfg?.mode === 'coming_soon' || (rainCfg?.mode === 'live' && !rainCfg.last_payload)) {
    rainwater = {
      rainfallMmHr: 0,
      tankPercent: 0,
      storedLiters: 0,
      capacityLiters: 10000,
      monthlyYieldLiters: 0,
      filterStatus: 'Clean',
    };
  } else if (rainCfg?.mode === 'live' && rainCfg.last_payload) {
    const p = rainCfg.last_payload;
    rainwater = {
      rainfallMmHr: pickNum(p, ['rainfallMmHr', 'rainfall', 'rain', 'value'], base.rainwater.rainfallMmHr),
      tankPercent: Math.max(0, Math.min(100, Math.round(pickNum(p, ['tankPercent', 'level', 'sump'], base.rainwater.tankPercent)))),
      storedLiters: pickNum(p, ['storedLiters', 'stored', 'volume'], base.rainwater.storedLiters),
      capacityLiters: pickNum(p, ['capacityLiters', 'capacity'], base.rainwater.capacityLiters),
      monthlyYieldLiters: Math.round(pickNum(p, ['monthlyYieldLiters', 'monthlyYield', 'yield'], base.rainwater.monthlyYieldLiters)),
      filterStatus: pickStr(p, ['filterStatus', 'filter'], base.rainwater.filterStatus) as RainwaterData['filterStatus'],
    };
  }

  // Solar
  const solarCfg = byId.get('solar');
  let solar: SolarData = base.solar;
  if (solarCfg?.mode === 'coming_soon' || (solarCfg?.mode === 'live' && !solarCfg.last_payload)) {
    solar = {
      powerKw: 0,
      capacityKw: 24,
      dailyYieldKwh: 0,
      efficiencyPercent: 0,
      batteryPercent: 0,
      gridMode: 'Balanced',
      curve: [0, 0, 0, 0, 0, 0, 0, 0],
    };
  } else if (solarCfg?.mode === 'live' && solarCfg.last_payload) {
    const p = solarCfg.last_payload;
    const kw = pickNum(p, ['powerKw', 'power', 'kw', 'value'], base.solar.powerKw);
    solar = {
      powerKw: kw,
      capacityKw: pickNum(p, ['capacityKw', 'capacity'], base.solar.capacityKw),
      dailyYieldKwh: pickNum(p, ['dailyYieldKwh', 'dailyYield', 'yield'], base.solar.dailyYieldKwh),
      efficiencyPercent: Math.round(pickNum(p, ['efficiencyPercent', 'efficiency', 'eff'], base.solar.efficiencyPercent)),
      batteryPercent: Math.round(pickNum(p, ['batteryPercent', 'battery', 'soc'], base.solar.batteryPercent)),
      gridMode: pickStr(p, ['gridMode', 'mode'], base.solar.gridMode) as SolarData['gridMode'],
      curve: [...base.solar.curve.slice(1), kw],
    };
  }

function degToCompass(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(((deg % 360) / 45)) % 8];
}

function mapWmoWeather(code: number): { condition: WeatherData['condition']; label: string } {
  if (code === 0 || code === 1) return { condition: 'sunny', label: 'Sunny' };
  if (code === 2) return { condition: 'partly-cloudy', label: 'Partly Cloudy' };
  if (code === 3 || code === 45 || code === 48) {
    return { condition: 'partly-cloudy', label: code === 3 ? 'Cloudy' : 'Misty' };
  }
  return { condition: 'rainy', label: code >= 95 ? 'Stormy' : 'Raining' };
}

function uvCategory(uv: number): string {
  if (uv <= 2) return 'Low';
  if (uv <= 5) return 'Moderate';
  if (uv <= 7) return 'High';
  return 'Very High';
}

  // Weather
  const weatherCfg = byId.get('weather');
  let weather: WeatherData = base.weather;
  if (weatherCfg?.mode === 'coming_soon' || (weatherCfg?.mode === 'live' && !weatherCfg.last_payload)) {
    weather = {
      temp: 0,
      feelsLike: 0,
      condition: 'partly-cloudy',
      conditionLabel: weatherCfg?.mode === 'live' ? 'Waiting for API' : 'Will be added soon',
      humidity: 0,
      windSpeed: 0,
      windDir: '--',
      uvIndex: 0,
      uvLabel: 'N/A',
      pressure: 0,
    };
  } else if (weatherCfg?.mode === 'live' && weatherCfg.last_payload) {
    const p = weatherCfg.last_payload;
    if (p.current && typeof p.current === 'object') {
      const cur = p.current as Record<string, unknown>;
      const wmo = mapWmoWeather(pickNum(cur, ['weather_code'], 2));
      let uv = 0;
      if (p.hourly && typeof p.hourly === 'object') {
        const hourly = p.hourly as { time?: string[]; uv_index?: number[] };
        const curHour = typeof cur.time === 'string' ? cur.time.slice(0, 13) + ':00' : '';
        const idx = hourly.time ? hourly.time.indexOf(curHour) : -1;
        if (idx >= 0 && hourly.uv_index && typeof hourly.uv_index[idx] === 'number') {
          uv = Math.round(hourly.uv_index[idx]);
        }
      }
      let forecast: WeatherData['forecast'] = undefined;
      let noRainNextDays = false;
      if (p.daily && typeof p.daily === 'object') {
        const daily = p.daily as {
          time?: string[];
          weather_code?: number[];
          temperature_2m_max?: number[];
          temperature_2m_min?: number[];
          precipitation_sum?: number[];
        };
        const sums = daily.precipitation_sum || [];
        noRainNextDays = sums.length >= 3 && sums.slice(0, 3).every((s) => (s || 0) <= 0.1);
        const labels = ['Tomorrow', 'Day After'];
        forecast = [1, 2]
          .filter((idx) => daily.time && daily.time[idx])
          .map((idx, pos) => ({
            label: labels[pos] || daily.time![idx],
            maxTemp: Math.round(daily.temperature_2m_max?.[idx] ?? 0),
            minTemp: Math.round(daily.temperature_2m_min?.[idx] ?? 0),
            summary: mapWmoWeather(daily.weather_code?.[idx] ?? 2).label,
            rainMm: Math.round((daily.precipitation_sum?.[idx] ?? 0) * 10) / 10,
          }));
      }
      weather = {
        temp: Math.round(pickNum(cur, ['temperature_2m'], 0)),
        feelsLike: Math.round(pickNum(cur, ['apparent_temperature'], 0)),
        condition: wmo.condition,
        conditionLabel: `${wmo.label} • Kakinada`,
        humidity: Math.round(pickNum(cur, ['relative_humidity_2m'], 0)),
        windSpeed: Math.round(pickNum(cur, ['wind_speed_10m'], 0)),
        windDir: degToCompass(pickNum(cur, ['wind_direction_10m'], 0)),
        uvIndex: uv,
        uvLabel: uvCategory(uv),
        pressure: Math.round(pickNum(cur, ['surface_pressure'], 1013)),
        forecast,
        noRainNextDays,
      };
    } else {
      weather = {
        temp: Math.round(pickNum(p, ['temp', 'temperature', 'value'], base.weather.temp)),
        feelsLike: Math.round(pickNum(p, ['feelsLike', 'feels_like'], base.weather.feelsLike)),
        condition: base.weather.condition,
        conditionLabel: pickStr(p, ['conditionLabel', 'condition', 'summary'], base.weather.conditionLabel),
        humidity: Math.round(pickNum(p, ['humidity', 'hum', 'rh'], base.weather.humidity)),
        windSpeed: Math.round(pickNum(p, ['windSpeed', 'wind'], base.weather.windSpeed)),
        windDir: pickStr(p, ['windDir', 'wind_dir'], base.weather.windDir),
        uvIndex: Math.round(pickNum(p, ['uvIndex', 'uv'], base.weather.uvIndex)),
        uvLabel: pickStr(p, ['uvLabel'], base.weather.uvLabel),
        pressure: Math.round(pickNum(p, ['pressure', 'hpa'], base.weather.pressure)),
      };
    }
  }

  // Compute honest, dynamic Sustainability Index from active sensors only
  const factors: Array<{ label: string; score: number; weightNum: number }> = [];
  const breakdown: CampusTelemetry['indexBreakdown'] = [];

  if (airQuality.aqi > 0) {
    const airScore = Math.max(0, Math.min(100, Math.round(100 - (airQuality.aqi / 150) * 100)));
    factors.push({ label: 'Air Quality', score: airScore, weightNum: 35 });
    breakdown.push({ label: 'Air Quality', detail: `${airQuality.aqi} AQI`, score: airScore, weight: 'Active' });
  } else {
    breakdown.push({ label: 'Air Quality', detail: 'No data receiving', score: null, weight: 'Excluded' });
  }

  if (solar.efficiencyPercent > 0) {
    const solarScore = Math.min(100, Math.round(solar.efficiencyPercent));
    factors.push({ label: 'Solar Grid', score: solarScore, weightNum: 35 });
    breakdown.push({ label: 'Solar Grid', detail: `${solar.efficiencyPercent}% eff`, score: solarScore, weight: 'Active' });
  } else {
    breakdown.push({ label: 'Solar Grid', detail: 'Offline', score: null, weight: 'Excluded' });
  }

  if (waterTank.levelPercent > 0) {
    const waterScore = Math.min(100, Math.round(waterTank.levelPercent));
    factors.push({ label: 'Water Tank', score: waterScore, weightNum: 30 });
    breakdown.push({ label: 'Water Tank', detail: `${waterTank.levelPercent}% reserve`, score: waterScore, weight: 'Active' });
  } else {
    breakdown.push({ label: 'Water Tank', detail: 'Empty / Offline', score: null, weight: 'Excluded' });
  }

  if (rainwater.rainfallMmHr > 0 || rainwater.monthlyYieldLiters > 0) {
    const rainScore = Math.min(100, Math.round(rainwater.tankPercent));
    factors.push({ label: 'Rainwater', score: rainScore, weightNum: 15 });
    breakdown.push({ label: 'Rainwater', detail: `${rainwater.tankPercent}% sump`, score: rainScore, weight: 'Active' });
  } else {
    breakdown.push({ label: 'Rainwater', detail: '00 L (No rain 2 mo)', score: null, weight: 'Dry season' });
  }

  const totalWeight = factors.reduce((acc, f) => acc + f.weightNum, 0);
  const computedIndex =
    totalWeight > 0
      ? Math.round(factors.reduce((acc, f) => acc + f.score * f.weightNum, 0) / totalWeight)
      : 0;

  const computedStatus: CampusTelemetry['campusStatus'] =
    computedIndex >= 85 ? 'Optimal' : computedIndex >= 65 ? 'Balanced' : 'High Load';

  return {
    ...base,
    campusIndex: computedIndex,
    campusStatus: computedStatus,
    indexBreakdown: breakdown,
    airQuality,
    waterTank,
    rainwater,
    solar,
    weather,
  };
}
