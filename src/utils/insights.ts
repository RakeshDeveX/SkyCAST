import type { TempUnit, WeatherBundle } from '../types/weather';
import { formatHourLabel, formatTemp } from './formatters';
import { getWmoWeatherInfo } from './wmo';

/**
 * Calculates dew point in °C using the Magnus-Tetens approximation.
 */
export function calculateDewPointC(tempC: number, relativeHumidity: number): number {
  const rh = Math.min(100, Math.max(1, relativeHumidity));
  const a = 17.625;
  const b = 243.04;
  const alpha = Math.log(rh / 100) + (a * tempC) / (b + tempC);
  return (b * alpha) / (a - alpha);
}

export function getDewPointComfort(dewPointC: number): string {
  if (dewPointC < 10) return 'Dry & crisp';
  if (dewPointC < 16) return 'Comfortable';
  if (dewPointC < 20) return 'Mildly humid';
  return 'Muggy air';
}

export interface AtmosphericAdvisory {
  tone: 'amber' | 'rose' | 'sky';
  title: string;
  detail: string;
}

/**
 * Surfaces an editorial advisory only when notable atmospheric or air-quality thresholds are met.
 */
export function getAtmosphericAdvisory(weather: WeatherBundle): AtmosphericAdvisory | null {
  const { current, airQuality } = weather;
  const { category } = getWmoWeatherInfo(current.weatherCode);

  if (category === 'storm') {
    return {
      tone: 'rose',
      title: 'Thunderstorm Activity',
      detail: 'Electrical storm conditions nearby — plan indoor shelter and monitor updates.',
    };
  }

  if (airQuality?.usAqi !== null && airQuality?.usAqi !== undefined && airQuality.usAqi > 150) {
    return {
      tone: 'rose',
      title: `Elevated Air Quality Alert (AQI ${Math.round(airQuality.usAqi)})`,
      detail: 'Particulate levels are unhealthy — limit strenuous outdoor activity.',
    };
  }

  if (current.uvIndex !== null && current.uvIndex >= 8) {
    return {
      tone: 'amber',
      title: `Very High UV Exposure (${current.uvIndex.toFixed(1)})`,
      detail: 'Strong solar radiation right now — sunglasses and SPF protection advised.',
    };
  }

  if (current.windSpeedKmh >= 45) {
    return {
      tone: 'amber',
      title: 'Strong Surface Winds',
      detail: `Sustained winds at ${Math.round(current.windSpeedKmh)} km/h — expect brisk gusts outdoors.`,
    };
  }

  if (current.temperatureC <= 0) {
    return {
      tone: 'sky',
      title: 'Sub-Freezing Conditions',
      detail: 'Temperatures at or below freezing — watch for frost or slick surfaces.',
    };
  }

  return null;
}

/**
 * Generates a concise editorial summary sentence from live hourly & daily forecast data.
 */
export function buildWeatherBriefing(weather: WeatherBundle, tempUnit: TempUnit): string {
  const { current, hourly, daily } = weather;
  const next12 = hourly.slice(1, 13);
  const peakRainHour = next12.reduce<(typeof hourly)[number] | null>((best, item) => {
    const chance = item.precipitationProbability ?? 0;
    if (chance < 40) return best;
    if (!best || chance > (best.precipitationProbability ?? 0)) return item;
    return best;
  }, null);

  if (peakRainHour && peakRainHour.precipitationProbability) {
    return `Precipitation likelihood peaks at ${peakRainHour.precipitationProbability}% around ${formatHourLabel(peakRainHour.time)}.`;
  }

  const today = daily[0];
  if (today) {
    const { category } = getWmoWeatherInfo(current.weatherCode);
    const high = formatTemp(today.tempMaxC, tempUnit, true);
    const low = formatTemp(today.tempMinC, tempUnit, true);
    if (category === 'clear' && current.isDay) {
      return `Clear atmospheric visibility today, ranging from ${low} to ${high}.`;
    }
    if (category === 'clear' && !current.isDay) {
      return `Calm, clear night ahead with temperatures settling near ${low}.`;
    }
    return `Expect ${getWmoWeatherInfo(today.weatherCode).label.toLowerCase()} conditions today with highs near ${high} and lows around ${low}.`;
  }

  return `${getWmoWeatherInfo(current.weatherCode).label} with steady atmospheric conditions.`;
}
