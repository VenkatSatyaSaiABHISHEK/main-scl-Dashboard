export type DockModuleId =
  | 'air'
  | 'water'
  | 'rainwater'
  | 'weather'
  | 'solar'
  | 'healthcare';

export interface DockItemConfig {
  id: DockModuleId;
  label: string;
  description: string;
  /** Set to a live URL string when ready; null shows the Server Maintenance notice */
  url: string | null;
}

/**
 * Central configuration for all sub-dashboard links.
 * Edit URLs directly here when a module's website goes live.
 */
export const CAMPUS_DOCK_LINKS: DockItemConfig[] = [
  {
    id: 'air',
    label: 'Air Quality',
    description: 'Campus outdoor air quality monitoring',
    url: 'https://air.kietscl.tech',
  },
  {
    id: 'water',
    label: 'Water Tank',
    description: 'Overhead water reserve monitoring',
    url: null,
  },
  {
    id: 'rainwater',
    label: 'Rainwater',
    description: 'Rainwater harvesting & sump telemetry',
    url: null,
  },
  {
    id: 'weather',
    label: 'Weather',
    description: 'Real-time Kakinada weather forecast',
    url: 'https://open-meteo.com/',
  },
  {
    id: 'solar',
    label: 'Solar',
    description: 'Rooftop solar generation & battery grid',
    url: null,
  },
  {
    id: 'healthcare',
    label: 'Healthcare',
    description: 'KIET Healthcare — student roll-number checkup & medicine log',
    url: 'https://khc.kietscl.tech',
  },
];
