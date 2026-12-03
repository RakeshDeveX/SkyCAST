import type { WeatherCategory } from '../types/weather';

export interface WmoWeatherInfo {
  code: number;
  label: string;
  shortLabel: string;
  category: WeatherCategory;
}

const WMO_MAP: Record<number, Omit<WmoWeatherInfo, 'code'>> = {
  0: { label: 'Clear Sky', shortLabel: 'Clear', category: 'clear' },
  1: { label: 'Mainly Clear', shortLabel: 'Mostly Clear', category: 'partly-cloudy' },
  2: { label: 'Partly Cloudy', shortLabel: 'Partly Cloudy', category: 'partly-cloudy' },
  3: { label: 'Overcast', shortLabel: 'Overcast', category: 'cloudy' },
  45: { label: 'Fog', shortLabel: 'Fog', category: 'fog' },
  48: { label: 'Depositing Rime Fog', shortLabel: 'Rime Fog', category: 'fog' },
  51: { label: 'Light Drizzle', shortLabel: 'Light Drizzle', category: 'drizzle' },
  53: { label: 'Moderate Drizzle', shortLabel: 'Drizzle', category: 'drizzle' },
  55: { label: 'Dense Drizzle', shortLabel: 'Heavy Drizzle', category: 'drizzle' },
  56: { label: 'Light Freezing Drizzle', shortLabel: 'Freezing Drizzle', category: 'drizzle' },
  57: { label: 'Dense Freezing Drizzle', shortLabel: 'Freezing Drizzle', category: 'drizzle' },
  61: { label: 'Slight Rain', shortLabel: 'Light Rain', category: 'rain' },
  63: { label: 'Moderate Rain', shortLabel: 'Rain', category: 'rain' },
  65: { label: 'Heavy Rain', shortLabel: 'Heavy Rain', category: 'rain' },
  66: { label: 'Light Freezing Rain', shortLabel: 'Freezing Rain', category: 'rain' },
  67: { label: 'Heavy Freezing Rain', shortLabel: 'Freezing Rain', category: 'rain' },
  71: { label: 'Slight Snowfall', shortLabel: 'Light Snow', category: 'snow' },
  73: { label: 'Moderate Snowfall', shortLabel: 'Snow', category: 'snow' },
  75: { label: 'Heavy Snowfall', shortLabel: 'Heavy Snow', category: 'snow' },
  77: { label: 'Snow Grains', shortLabel: 'Snow Grains', category: 'snow' },
  80: { label: 'Slight Rain Showers', shortLabel: 'Light Showers', category: 'rain' },
  81: { label: 'Moderate Rain Showers', shortLabel: 'Showers', category: 'rain' },
  82: { label: 'Violent Rain Showers', shortLabel: 'Heavy Showers', category: 'rain' },
  85: { label: 'Slight Snow Showers', shortLabel: 'Snow Showers', category: 'snow' },
  86: { label: 'Heavy Snow Showers', shortLabel: 'Heavy Snow', category: 'snow' },
  95: { label: 'Thunderstorm', shortLabel: 'Thunderstorm', category: 'storm' },
  96: { label: 'Thunderstorm with Slight Hail', shortLabel: 'Storm & Hail', category: 'storm' },
  99: { label: 'Thunderstorm with Heavy Hail', shortLabel: 'Severe Storm', category: 'storm' },
};

export function getWmoWeatherInfo(code: number): WmoWeatherInfo {
  const entry = WMO_MAP[code];
  if (entry) {
    return { code, ...entry };
  }
  return {
    code,
    label: 'Unknown Conditions',
    shortLabel: 'Unknown',
    category: 'cloudy',
  };
}
