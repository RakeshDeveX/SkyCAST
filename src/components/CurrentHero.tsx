import { Clock, Droplets, MapPin, Wind } from 'lucide-react';
import type { TempUnit, WeatherBundle, WindUnit } from '../types/weather';
import {
  formatCityLocalClock,
  formatRelativeTimestamp,
  formatTemp,
  formatWindSpeed,
} from '../utils/formatters';
import { buildWeatherBriefing, calculateDewPointC } from '../utils/insights';
import { getWmoWeatherInfo } from '../utils/wmo';
import { WeatherIcon } from './WeatherIcon';

interface CurrentHeroProps {
  weather: WeatherBundle;
  tempUnit: TempUnit;
  windUnit: WindUnit;
  nowMs: number;
}

export function CurrentHero({ weather, tempUnit, windUnit, nowMs }: CurrentHeroProps) {
  const { location, current, daily, timezone, utcOffsetSeconds, fetchedAt } = weather;
  const condition = getWmoWeatherInfo(current.weatherCode);
  const today = daily[0];
  const localClock = formatCityLocalClock(timezone, utcOffsetSeconds, nowMs);
  const locationSubtitle = [location.admin1, location.country].filter(Boolean).join(', ');
  const dewPointC = calculateDewPointC(current.temperatureC, current.humidity);
  const briefing = buildWeatherBriefing(weather, tempUnit);

  return (
    <section
      aria-label="Current weather overview"
      className="glass-card animate-fade-in-up relative flex h-full flex-col justify-between overflow-hidden p-5 sm:p-7 lg:p-8"
      style={{ animationDelay: '40ms' }}
    >
      {/* Subtle decorative radial highlight inside hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-sky-400/[0.08] blur-3xl"
      />

      <div className="relative flex flex-col items-start text-left">
        {/* Location badge + Local Time */}
        <div className="flex flex-wrap items-center gap-2">
          {location.isCurrentLocation && (
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/25 bg-sky-400/10 px-2.5 py-0.5 text-[11px] font-light tracking-wider text-sky-200">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              Current Location
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-xs font-light tracking-wider text-slate-300/80">
            <Clock className="h-3.5 w-3.5 text-sky-300/75" aria-hidden="true" />
            {localClock} ({weather.timezoneAbbreviation})
          </span>
        </div>

        <h2 className="font-display mt-2.5 text-3xl font-light tracking-wide text-white sm:mt-3 sm:text-[42px] sm:leading-tight">
          {location.name}
        </h2>
        {locationSubtitle && (
          <p className="mt-0.5 text-sm font-light tracking-wide text-slate-300/75 sm:text-base">
            {locationSubtitle}
          </p>
        )}

        {/* Editorial Hero Temperature & Animated Medallion */}
        <div className="mt-4 flex w-full flex-row items-center justify-between gap-3 sm:mt-6 sm:gap-5">
          <div className="min-w-0">
            <p className="font-display text-6xl font-light leading-none tracking-tight text-white sm:text-7xl lg:text-[88px]">
              {formatTemp(current.temperatureC, tempUnit)}
            </p>
            <p className="mt-2 text-lg font-light italic tracking-wide text-sky-100/95 sm:mt-2.5 sm:text-xl">
              {condition.label}
            </p>
            {today && (
              <p className="mt-1 text-xs font-light tracking-widest text-slate-200/80 sm:mt-1.5 sm:text-sm">
                H:{formatTemp(today.tempMaxC, tempUnit)} &nbsp;·&nbsp; L:
                {formatTemp(today.tempMinC, tempUnit)}
              </p>
            )}
          </div>

          <div className="group flex shrink-0 flex-col items-center justify-center rounded-[22px] bg-slate-900/55 px-4 py-3 shadow-[0_22px_42px_-10px_rgba(0,2,10,0.92),0_0_30px_-10px_rgba(56,189,248,0.18)] transition-all duration-300 hover:-translate-y-1 hover:bg-slate-800/65 hover:shadow-[0_28px_52px_-8px_rgba(0,2,10,0.98),0_0_38px_-8px_rgba(56,189,248,0.28)] sm:rounded-[26px] sm:px-6 sm:py-5">
            <WeatherIcon
              code={current.weatherCode}
              isDay={current.isDay}
              animated
              className="h-14 w-14 drop-shadow-[0_14px_20px_rgba(0,2,10,0.85)] sm:h-20 sm:w-20 lg:h-24 lg:w-24"
            />
            <span className="mt-1.5 text-[11px] font-light tracking-wider text-slate-300/80 sm:mt-2 sm:text-xs">
              Feels {formatTemp(current.apparentTemperatureC, tempUnit, true)}
            </span>
          </div>
        </div>

        {/* Live Atmospheric Briefing */}
        <p className="mt-4 text-xs font-light leading-relaxed text-slate-200/85 sm:mt-5 sm:text-sm">
          {briefing}
        </p>
      </div>

      {/* Quick Glance Strip + Updated Metadata */}
      <div className="relative mt-4 space-y-2.5 border-t border-slate-400/[0.10] pt-3.5 sm:mt-5 sm:space-y-3 sm:pt-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-light tracking-wide text-slate-200/85">
          <span className="inline-flex items-center gap-1.5">
            <Droplets className="h-3.5 w-3.5 text-cyan-300/85" aria-hidden="true" />
            Humidity {Math.round(current.humidity)}%
          </span>
          <span className="text-slate-500/50">•</span>
          <span>Dew point {formatTemp(dewPointC, tempUnit)}</span>
          <span className="text-slate-500/50">•</span>
          <span className="inline-flex items-center gap-1.5">
            <Wind className="h-3.5 w-3.5 text-sky-300/85" aria-hidden="true" />
            {formatWindSpeed(current.windSpeedKmh, windUnit)}
          </span>
        </div>

        <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] font-light tracking-wider text-slate-300/60">
          <span>
            {location.latitude.toFixed(2)}°, {location.longitude.toFixed(2)}°
          </span>
          <span>Updated {formatRelativeTimestamp(fetchedAt)}</span>
        </div>
      </div>
    </section>
  );
}
