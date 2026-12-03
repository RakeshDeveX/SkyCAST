import { CalendarDays, ChevronDown, Droplets, Sun, Sunrise, Sunset } from 'lucide-react';
import { useState } from 'react';
import type { DailyPoint, TempUnit } from '../types/weather';
import { formatDayLabel, formatHourLabel, formatShortDate, formatTemp } from '../utils/formatters';
import { getWmoWeatherInfo } from '../utils/wmo';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastProps {
  daily: DailyPoint[];
  currentTempC: number;
  tempUnit: TempUnit;
}

export function DailyForecast({ daily, currentTempC, tempUnit }: DailyForecastProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  if (daily.length === 0) return null;

  const weekMin = Math.min(...daily.map((d) => d.tempMinC));
  const weekMax = Math.max(...daily.map((d) => d.tempMaxC));
  const totalSpan = Math.max(weekMax - weekMin, 1);

  const clampedCurrentPct = Math.min(
    100,
    Math.max(0, ((currentTempC - weekMin) / totalSpan) * 100)
  );

  return (
    <section
      aria-label="7-day forecast"
      className="glass-card animate-fade-in-up p-5 sm:p-6"
      style={{ animationDelay: '150ms' }}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-sky-300/85" aria-hidden="true" />
          <h3 className="text-xs font-normal uppercase tracking-[0.18em] text-slate-300/85">
            7-Day Outlook
          </h3>
        </div>
        <span className="text-[11px] font-light tracking-wider text-slate-300/65">
          Range {formatTemp(weekMin, tempUnit)} – {formatTemp(weekMax, tempUnit)}
        </span>
      </div>

      <ul className="divide-y divide-slate-400/[0.08]">
        {daily.map((day, idx) => {
          const leftPct = ((day.tempMinC - weekMin) / totalSpan) * 100;
          const widthPct = Math.max(8, ((day.tempMaxC - day.tempMinC) / totalSpan) * 100);
          const condition = getWmoWeatherInfo(day.weatherCode);
          const rainChance = day.precipitationProbabilityMax;
          const isExpanded = expandedIndex === idx;

          return (
            <li key={day.date} className="py-1.5 first:pt-0 last:pb-0">
              <button
                type="button"
                onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                aria-expanded={isExpanded}
                className="grid w-full grid-cols-[54px_34px_38px_minmax(0,1fr)_16px] items-center gap-1.5 rounded-2xl px-1.5 py-2.5 text-left transition-colors duration-200 hover:bg-slate-800/40 focus:outline-none focus:ring-2 focus:ring-sky-400/35 sm:grid-cols-[78px_46px_50px_minmax(0,1fr)_20px] sm:gap-3 sm:px-2"
              >
                <div className="leading-tight">
                  <span
                    className={`block text-base tracking-wide ${
                      idx === 0 ? 'font-normal text-white' : 'font-light text-slate-100/90'
                    }`}
                  >
                    {formatDayLabel(day.date, idx)}
                  </span>
                  <span className="block text-[10px] font-light text-slate-400/80">
                    {formatShortDate(day.date)}
                  </span>
                </div>

                <div className="flex items-center justify-center" title={condition.label}>
                  <WeatherIcon code={day.weatherCode} isDay className="h-6 w-6" />
                </div>

                <div className="flex items-center justify-start gap-1 text-xs font-light text-cyan-300/90">
                  {rainChance !== null && rainChance > 0 ? (
                    <>
                      <Droplets className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{rainChance}%</span>
                    </>
                  ) : (
                    <span className="text-slate-400/50">—</span>
                  )}
                </div>

                {/* Low -> Range Bar -> High */}
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <span className="w-8 text-right text-sm font-light text-slate-300/80">
                    {formatTemp(day.tempMinC, tempUnit)}
                  </span>

                  <div
                    aria-label={`Temperature range from ${formatTemp(day.tempMinC, tempUnit, true)} to ${formatTemp(day.tempMaxC, tempUnit, true)}`}
                    className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-slate-400/15"
                  >
                    <div
                      className="absolute inset-y-0 rounded-full transition-all duration-500"
                      style={{
                        left: `${leftPct}%`,
                        width: `${Math.min(100 - leftPct, widthPct)}%`,
                        background:
                          'linear-gradient(90deg, #38bdf8 0%, #34d399 45%, #fbbf24 80%, #fb923c 100%)',
                      }}
                    />
                    {idx === 0 && (
                      <span
                        title="Current temperature"
                        className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-slate-900 bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
                        style={{ left: `${clampedCurrentPct}%` }}
                      />
                    )}
                  </div>

                  <span className="w-8 text-right text-sm font-normal text-white">
                    {formatTemp(day.tempMaxC, tempUnit)}
                  </span>
                </div>

                <ChevronDown
                  className={`h-4 w-4 text-slate-400/75 transition-transform duration-300 ${
                    isExpanded ? 'rotate-180 text-sky-300' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {/* Smooth Accordion Drawer */}
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                  isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="mx-2 mb-2 mt-1 grid grid-cols-2 gap-2 rounded-2xl border border-slate-400/[0.09] bg-slate-900/45 px-3.5 py-2.5 text-xs font-light text-slate-200/90 sm:grid-cols-4">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                        Condition
                      </span>
                      <span className="mt-0.5 block italic text-white">{condition.label}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Sun className="h-3.5 w-3.5 text-amber-300/80" aria-hidden="true" />
                      <div>
                        <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                          Peak UV
                        </span>
                        <span className="text-white">
                          {day.uvIndexMax !== null ? day.uvIndexMax.toFixed(1) : '—'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Droplets className="h-3.5 w-3.5 text-cyan-300/80" aria-hidden="true" />
                      <div>
                        <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                          Rain Sum
                        </span>
                        <span className="text-white">
                          {day.precipitationSumMm !== null
                            ? `${day.precipitationSumMm.toFixed(1)} mm`
                            : '—'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div>
                        <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400">
                          <Sunrise className="h-3 w-3 text-amber-200/80" /> Sun
                        </span>
                        <span className="text-white">
                          {formatHourLabel(day.sunrise, true)} / {formatHourLabel(day.sunset, true)}
                        </span>
                      </div>
                      <Sunset className="hidden h-3 w-3 text-orange-300/70" aria-hidden="true" />
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
