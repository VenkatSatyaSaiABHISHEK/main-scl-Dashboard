export const TELEMETRY_SCHEMA_REV = 3;

export type CampusScenario = 'optimal' | 'monsoon' | 'peak';

export type BlockMode = 'demo' | 'live' | 'coming_soon';

export type SensorBlockId = 'air' | 'water' | 'rainwater' | 'solar' | 'weather';

export interface SensorBlockConfig {
  id: SensorBlockId;
  label: string;
  mode: BlockMode;
  api_url: string;
  website_url: string;
  last_payload: Record<string, unknown> | null;
  last_fetched_at: string | null;
  updated_at?: string;
}

export type WeatherCondition = 'sunny' | 'partly-cloudy' | 'rainy';

export interface AirQualityData {
  aqi: number;
  status: 'Good' | 'Moderate' | 'Sensitive';
  pm25: number;
  pm10: number;
  temp: number;
  humidity: number;
  history: number[];
}

export interface WeatherForecastDay {
  label: string;
  maxTemp: number;
  minTemp: number;
  summary: string;
  rainMm: number;
}

export interface WeatherData {
  temp: number;
  feelsLike: number;
  condition: WeatherCondition;
  conditionLabel: string;
  humidity: number;
  windSpeed: number;
  windDir: string;
  uvIndex: number;
  uvLabel: string;
  pressure: number;
  forecast?: WeatherForecastDay[];
  noRainNextDays?: boolean;
}

export interface WaterTankData {
  levelPercent: number;
  volumeLiters: number;
  capacityLiters: number;
  pumpStatus: 'Auto • Standby' | 'Active • Filling';
  tdsPpm: number;
  inflowLpm: number;
}

export interface RainwaterData {
  rainfallMmHr: number;
  tankPercent: number;
  storedLiters: number;
  capacityLiters: number;
  monthlyYieldLiters: number;
  filterStatus: 'Clean' | 'Active Flow';
}

export interface SolarData {
  powerKw: number;
  capacityKw: number;
  dailyYieldKwh: number;
  efficiencyPercent: number;
  batteryPercent: number;
  gridMode: 'Exporting' | 'Charging' | 'Balanced';
  curve: number[];
}

export interface IndexBreakdownItem {
  label: string;
  detail: string;
  score: number | null;
  weight: string;
}

export interface CampusTelemetry {
  campusIndex: number;
  campusStatus: 'Optimal' | 'Balanced' | 'High Load';
  indexBreakdown?: IndexBreakdownItem[];
  activeNodes: number;
  totalNodes: number;
  solarOffsetPercent: number;
  airQuality: AirQualityData;
  weather: WeatherData;
  waterTank: WaterTankData;
  rainwater: RainwaterData;
  solar: SolarData;
  lastUpdated: string;
}

export interface DashboardLinkConfig {
  id: 'air' | 'water' | 'rainwater' | 'weather' | 'solar';
  label: string;
  shortLabel: string;
  url: string;
  accentColor: string;
}
