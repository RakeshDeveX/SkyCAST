import type { TempUnit, WindUnit } from '../types/weather';

export function convertTemp(celsius: number, unit: TempUnit): number {
  return unit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
}

export function formatTemp(celsius: number, unit: TempUnit, includeUnit = false): string {
  const rounded = Math.round(convertTemp(celsius, unit));
  return includeUnit ? `${rounded}°${unit}` : `${rounded}°`;
}

export function convertWindSpeed(kmh: number, unit: WindUnit): number {
  return unit === 'mph' ? kmh * 0.621371 : kmh;
}

export function formatWindSpeed(kmh: number, unit: WindUnit): string {
  const val = Math.round(convertWindSpeed(kmh, unit));
  return `${val} ${unit === 'mph' ? 'mph' : 'km/h'}`;
}

export function formatVisibility(meters: number | null, windUnit: WindUnit): string {
  if (meters === null || Number.isNaN(meters)) return '—';
  if (windUnit === 'mph') {
    const miles = meters / 1609.344;
    return `${miles >= 10 ? Math.round(miles) : miles.toFixed(1)} mi`;
  }
  const km = meters / 1000;
  return `${km >= 10 ? Math.round(km) : km.toFixed(1)} km`;
}

export function getCompassDirection(degrees: number): string {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const normalized = ((degrees % 360) + 360) % 360;
  const idx = Math.round(normalized / 22.5) % 16;
  return dirs[idx];
}

export function getUvCategory(uv: number | null): { label: string; colorClass: string; barColor: string } {
  if (uv === null || Number.isNaN(uv)) {
    return { label: 'Unavailable', colorClass: 'text-slate-300', barColor: '#94a3b8' };
  }
  if (uv < 3) return { label: 'Low', colorClass: 'text-emerald-300', barColor: '#34d399' };
  if (uv < 6) return { label: 'Moderate', colorClass: 'text-amber-300', barColor: '#fbbf24' };
  if (uv < 8) return { label: 'High', colorClass: 'text-orange-300', barColor: '#fb923c' };
  if (uv < 11) return { label: 'Very High', colorClass: 'text-rose-300', barColor: '#f87171' };
  return { label: 'Extreme', colorClass: 'text-purple-300', barColor: '#c084fc' };
}

export interface AqiCategory {
  label: string;
  advice: string;
  badgeClass: string;
  accentHex: string;
}

export function getAqiCategory(aqi: number | null): AqiCategory {
  if (aqi === null || Number.isNaN(aqi)) {
    return {
      label: 'Unavailable',
      advice: 'Air quality readings are unavailable for this location.',
      badgeClass: 'bg-slate-400/10 text-slate-300 border-slate-400/20',
      accentHex: '#94a3b8',
    };
  }
  if (aqi <= 50) {
    return {
      label: 'Good',
      advice: 'Air quality is clean and poses little or no risk.',
      badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
      accentHex: '#34d399',
    };
  }
  if (aqi <= 100) {
    return {
      label: 'Moderate',
      advice: 'Acceptable air quality; unusually sensitive individuals should take care.',
      badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
      accentHex: '#fbbf24',
    };
  }
  if (aqi <= 150) {
    return {
      label: 'Unhealthy for Sensitive Groups',
      advice: 'Sensitive groups may experience health effects; limit prolonged exertion.',
      badgeClass: 'bg-orange-500/20 text-orange-300 border-orange-400/30',
      accentHex: '#fb923c',
    };
  }
  if (aqi <= 200) {
    return {
      label: 'Unhealthy',
      advice: 'Everyone may begin to experience health effects; reduce outdoor activity.',
      badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
      accentHex: '#f87171',
    };
  }
  if (aqi <= 300) {
    return {
      label: 'Very Unhealthy',
      advice: 'Health alert: increased risk for everyone. Avoid outdoor exertion.',
      badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-400/30',
      accentHex: '#c084fc',
    };
  }
  return {
    label: 'Hazardous',
    advice: 'Emergency conditions: remain indoors and keep windows closed.',
    badgeClass: 'bg-red-600/25 text-red-200 border-red-400/40',
    accentHex: '#e11d48',
  };
}

/**
 * Formats an Open-Meteo local ISO timestamp like "2026-12-03T10:00" to "10:00 AM" or "10 AM"
 */
export function formatHourLabel(isoLocalTime: string, compact = false): string {
  const timePart = isoLocalTime.split('T')[1];
  if (!timePart) return isoLocalTime;
  const [hourStr, minStr] = timePart.split(':');
  const hour24 = Number(hourStr);
  const minute = Number(minStr ?? '0');
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  if (compact && minute === 0) {
    return `${hour12} ${period}`;
  }
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}

export function formatDayLabel(isoDate: string, index: number): string {
  if (index === 0) return 'Today';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const dateObj = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(dateObj);
}

export function formatShortDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return '';
  const dateObj = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(dateObj);
}

export function formatCityLocalClock(
  timezone: string,
  utcOffsetSeconds: number,
  nowMs: number
): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(nowMs));
  } catch {
    const shifted = new Date(nowMs + utcOffsetSeconds * 1000);
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'UTC',
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(shifted);
  }
}

export function formatRelativeTimestamp(timestampMs: number): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(new Date(timestampMs));
}

export function parseLocalDateTimeMinutes(isoLocal: string): number {
  // Returns minutes since midnight for "YYYY-MM-DDTHH:MM"
  const [, timePart] = isoLocal.split('T');
  if (!timePart) return 0;
  const [h, m] = timePart.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}
