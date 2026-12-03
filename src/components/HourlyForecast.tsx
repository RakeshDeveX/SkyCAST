import { Clock3, Droplets, Thermometer } from 'lucide-react';
import { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { HourlyPoint, TempUnit } from '../types/weather';
import { convertTemp, formatHourLabel, formatTemp } from '../utils/formatters';
import { getWmoWeatherInfo } from '../utils/wmo';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecastProps {
  hourly: HourlyPoint[];
  tempUnit: TempUnit;
}

type ChartMode = 'temp' | 'rain';

interface ChartDatum {
  label: string;
  fullTime: string;
  temp: number;
  tempC: number;
  precipChance: number;
  precipRaw: number | null;
  condition: string;
}

const SLIM_SERIF = '"Newsreader", "Times New Roman", Times, serif';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartDatum }>;
  tempUnit: TempUnit;
}

function HourlyChartTooltip({ active, payload, tempUnit }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div
      style={{ fontFamily: SLIM_SERIF }}
      className="rounded-2xl border border-sky-300/[0.14] bg-[#071126]/95 px-3.5 py-2.5 text-sm font-light text-white shadow-2xl backdrop-blur-xl"
    >
      <p className="text-xs tracking-wide text-slate-300/80">{item.fullTime}</p>
      <p className="font-display mt-0.5 text-xl font-normal text-sky-200">
        {formatTemp(item.tempC, tempUnit, true)}
      </p>
      <p className="text-xs italic text-slate-200/90">{item.condition}</p>
      {item.precipRaw !== null && (
        <p className="mt-1 flex items-center gap-1 text-xs text-cyan-300">
          <Droplets className="h-3 w-3" aria-hidden="true" />
          Rain chance: {item.precipRaw}%
        </p>
      )}
    </div>
  );
}

export function HourlyForecast({ hourly, tempUnit }: HourlyForecastProps) {
  const [selectedHourIdx, setSelectedHourIdx] = useState<number>(0);
  const [chartMode, setChartMode] = useState<ChartMode>('temp');

  if (hourly.length === 0) return null;

  const safeIdx = Math.min(selectedHourIdx, hourly.length - 1);
  const selectedHour = hourly[safeIdx];
  const selectedInfo = getWmoWeatherInfo(selectedHour.weatherCode);

  const chartData: ChartDatum[] = hourly.map((point, idx) => ({
    label: idx === 0 ? 'Now' : formatHourLabel(point.time, true),
    fullTime: idx === 0 ? 'Now' : formatHourLabel(point.time, false),
    temp: Math.round(convertTemp(point.temperatureC, tempUnit) * 10) / 10,
    tempC: point.temperatureC,
    precipChance: point.precipitationProbability ?? 0,
    precipRaw: point.precipitationProbability,
    condition: getWmoWeatherInfo(point.weatherCode).shortLabel,
  }));

  const isRainMode = chartMode === 'rain';
  const selectedChartLabel = chartData[safeIdx]?.label;

  return (
    <section
      aria-label="24-hour forecast"
      className="glass-card animate-fade-in-up min-w-0 p-5 sm:p-6"
      style={{ animationDelay: '100ms' }}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock3 className="h-4 w-4 text-sky-300/85" aria-hidden="true" />
          <h3 className="text-xs font-normal uppercase tracking-[0.18em] text-slate-300/85">
            Hourly Forecast &middot; 24 Hours
          </h3>
        </div>

        {/* Chart Mode Switcher */}
        <div
          role="group"
          aria-label="Hourly chart metric"
          className="inline-flex items-center rounded-full border border-slate-400/[0.10] bg-slate-900/45 p-0.5 text-xs font-light"
        >
          <button
            type="button"
            onClick={() => setChartMode('temp')}
            aria-pressed={!isRainMode}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition-all duration-200 ${
              !isRainMode ? 'bg-sky-400/20 text-white' : 'text-slate-300/75 hover:text-white'
            }`}
          >
            <Thermometer className="h-3 w-3" aria-hidden="true" />
            <span>Temperature</span>
          </button>
          <button
            type="button"
            onClick={() => setChartMode('rain')}
            aria-pressed={isRainMode}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition-all duration-200 ${
              isRainMode ? 'bg-cyan-400/20 text-cyan-100' : 'text-slate-300/75 hover:text-white'
            }`}
          >
            <Droplets className="h-3 w-3" aria-hidden="true" />
            <span>Rain %</span>
          </button>
        </div>
      </div>

      {/* Selected Hour Synced Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-900/40 px-3.5 py-2 text-xs font-light text-slate-200/85">
        <span className="tracking-wide">
          <span className="font-normal text-white">
            {safeIdx === 0 ? 'Current Hour' : formatHourLabel(selectedHour.time)}
          </span>{' '}
          &middot; <span className="italic text-sky-100">{selectedInfo.label}</span>
        </span>
        <span className="tracking-wide text-sky-200/90">
          {formatTemp(selectedHour.temperatureC, tempUnit, true)}
          {selectedHour.precipitationProbability !== null
            ? ` · Rain ${selectedHour.precipitationProbability}%`
            : ''}
        </span>
      </div>

      {/* Scrollable Horizontal Strip */}
      <div
        role="region"
        aria-label="Next 24 hours weather strip"
        tabIndex={0}
        className="scrollbar-thin -mx-1 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-3 focus:outline-none focus:ring-2 focus:ring-sky-400/40 sm:gap-2.5"
      >
        {hourly.map((hour, idx) => {
          const isNow = idx === 0;
          const isSelected = idx === safeIdx;
          const label = isNow ? 'Now' : formatHourLabel(hour.time, true);
          const precip = hour.precipitationProbability;

          return (
            <button
              key={hour.time}
              type="button"
              onClick={() => setSelectedHourIdx(idx)}
              className={`flex min-w-[68px] shrink-0 snap-start flex-col items-center justify-between gap-2 rounded-2xl px-2.5 py-2.5 text-center transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-sky-400/40 sm:min-w-[74px] sm:px-3 sm:py-3 ${
                isSelected
                  ? 'bg-sky-400/18 shadow-[0_10px_26px_-10px_rgba(56,189,248,0.45)]'
                  : 'bg-slate-900/45 shadow-sm hover:bg-slate-800/60'
              }`}
            >
              <span
                className={`text-xs tracking-wide ${
                  isSelected || isNow ? 'font-normal text-white' : 'font-light text-slate-300/80'
                }`}
              >
                {label}
              </span>
              <WeatherIcon
                code={hour.weatherCode}
                isDay={hour.isDay}
                animated={isSelected}
                className="h-7 w-7"
              />
              <span className="h-4 text-[11px] font-light text-cyan-300/90">
                {precip !== null && precip > 0 ? `${precip}%` : ''}
              </span>
              <span className="font-display text-lg font-normal text-white">
                {formatTemp(hour.temperatureC, tempUnit)}
              </span>
            </button>
          );
        })}
      </div>

      {/* 24-Hour Trend Chart */}
      <div className="mt-3 h-[160px] w-full min-w-0 border-t border-slate-400/[0.08] pt-3 sm:h-[180px] sm:pt-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="skycastTempFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7dd3fc" stopOpacity={0.38} />
                <stop offset="95%" stopColor="#7dd3fc" stopOpacity={0.01} />
              </linearGradient>
              <linearGradient id="skycastRainFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(148,163,184,0.08)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              interval={3}
              axisLine={false}
              tickLine={false}
              tick={{
                fill: 'rgba(226, 232, 240, 0.72)',
                fontSize: 12,
                fontFamily: SLIM_SERIF,
              }}
            />
            <YAxis
              domain={isRainMode ? [0, 100] : ['dataMin - 2', 'dataMax + 2']}
              axisLine={false}
              tickLine={false}
              tickFormatter={(val: number) =>
                isRainMode ? `${Math.round(val)}%` : `${Math.round(val)}°`
              }
              tick={{
                fill: 'rgba(226, 232, 240, 0.72)',
                fontSize: 12,
                fontFamily: SLIM_SERIF,
              }}
            />
            {selectedChartLabel && (
              <ReferenceLine
                x={selectedChartLabel}
                stroke="rgba(125, 211, 252, 0.45)"
                strokeDasharray="3 3"
              />
            )}
            <Tooltip
              content={<HourlyChartTooltip tempUnit={tempUnit} />}
              cursor={{ stroke: 'rgba(186, 230, 253, 0.35)', strokeWidth: 1 }}
            />
            <Area
              type="monotone"
              dataKey={isRainMode ? 'precipChance' : 'temp'}
              stroke={isRainMode ? '#22d3ee' : '#93c5fd'}
              strokeWidth={2}
              fill={isRainMode ? 'url(#skycastRainFill)' : 'url(#skycastTempFill)'}
              animationDuration={650}
              activeDot={{
                r: 5,
                fill: isRainMode ? '#22d3ee' : '#7dd3fc',
                stroke: '#ffffff',
                strokeWidth: 1.5,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
