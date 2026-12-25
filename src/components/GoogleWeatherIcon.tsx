import React from 'react';
import type { WeatherCondition } from '../types/telemetry';

export const ICON_GRID_BIAS = 0;

interface GoogleWeatherIconProps {
  condition: WeatherCondition;
  size?: number;
}

/**
 * Clean, layered Google-Weather-style vector illustration (no emojis).
 */
export const GoogleWeatherIcon: React.FC<GoogleWeatherIconProps> = ({
  condition,
  size = 56,
}) => {
  if (condition === 'sunny') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-label="Clear and Sunny">
        <defs>
          <radialGradient id="sunGlow" cx="32" cy="32" r="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="65%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F59E0B" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="22" fill="#FEF08A" fillOpacity="0.45" />
        <circle cx="32" cy="32" r="15" fill="url(#sunGlow)" />
      </svg>
    );
  }

  if (condition === 'rainy') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-label="Light Rain">
        <defs>
          <linearGradient id="rainCloud" x1="14" y1="16" x2="50" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>
        <path
          d="M20 40H46C51.5228 40 56 35.5228 56 30C56 24.8147 52.0537 20.5513 47.0012 20.0499C45.3245 14.2449 39.9636 10 33.6 10C25.868 10 19.6 16.268 19.6 24C19.6 24.2292 19.6055 24.4571 19.6164 24.6836C14.7779 25.3775 11 29.5387 11 34.6C11 37.5823 13.4177 40 16.4 40H20Z"
          fill="url(#rainCloud)"
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
        <path d="M23 46L20 53" stroke="#38BDF8" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M33 46L30 55" stroke="#0EA5E9" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M43 46L40 53" stroke="#38BDF8" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }

  // Default: partly-cloudy
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-label="Partly Cloudy">
      <defs>
        <radialGradient id="partSun" cx="38" cy="24" r="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#F59E0B" />
        </radialGradient>
        <linearGradient id="partCloud" x1="12" y1="24" x2="46" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
      </defs>
      <circle cx="39" cy="23" r="12" fill="url(#partSun)" />
      <path
        d="M18 46H43C47.9706 46 52 41.9706 52 37C52 32.3332 48.4483 28.4962 43.9011 28.0449C42.392 22.8204 37.5672 19 31.84 19C24.8812 19 19.24 24.6412 19.24 31.6C19.24 31.8063 19.245 32.0114 19.2548 32.2153C14.9001 32.8398 11.5 36.5848 11.5 41.14C11.5 43.8241 13.6759 46 16.36 46H18Z"
        fill="url(#partCloud)"
        stroke="#FFFFFF"
        strokeWidth="1.5"
      />
    </svg>
  );
};
