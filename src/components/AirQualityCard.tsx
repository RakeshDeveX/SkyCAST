import { Wind } from 'lucide-react';
import type { AirQualityData } from '../types/weather';
import { getAqiCategory } from '../utils/formatters';

interface AirQualityCardProps {
  airQuality: AirQualityData | null;
}

interface PollutantItem {
  label: string;
  value: string;
}

function buildPollutants(airQuality: AirQualityData): PollutantItem[] {
  return [
    {
      label: 'PM2.5',
      value: airQuality.pm25 !== null ? `${airQuality.pm25.toFixed(1)} µg/m³` : '—',
    },
    {
      label: 'PM10',
      value: airQuality.pm10 !== null ? `${airQuality.pm10.toFixed(1)} µg/m³` : '—',
    },
    {
      label: 'Ozone (O₃)',
      value: airQuality.ozone !== null ? `${Math.round(airQuality.ozone)} µg/m³` : '—',
    },
    {
      label: 'NO₂',
      value:
        airQuality.nitrogenDioxide !== null
          ? `${airQuality.nitrogenDioxide.toFixed(1)} µg/m³`
          : '—',
    },
  ];
}

export function AirQualityCard({ airQuality }: AirQualityCardProps) {
  const aqiValue = airQuality?.usAqi ?? null;
  const category = getAqiCategory(aqiValue);
  const markerPct = aqiValue !== null ? Math.min(98, Math.max(2, (aqiValue / 300) * 100)) : 0;
  const pollutants = airQuality ? buildPollutants(airQuality) : [];

  return (
    <section
      aria-label="Air quality index"
      className="glass-card glass-card-interactive animate-fade-in-up flex flex-col justify-between p-5 sm:p-6"
      style={{ animationDelay: '200ms' }}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wind className="h-4 w-4 text-emerald-300/90" aria-hidden="true" />
            <h3 className="text-xs font-normal uppercase tracking-[0.18em] text-slate-300/85">
              Air Quality &middot; US AQI
            </h3>
          </div>
          <span
            className={`rounded-full border px-3 py-0.5 text-xs font-normal tracking-wide ${category.badgeClass}`}
          >
            {category.label}
          </span>
        </div>

        <div className="mt-4 flex items-baseline gap-3">
          <span className="font-display text-5xl font-light text-white">
            {aqiValue !== null ? Math.round(aqiValue) : '—'}
          </span>
          <span className="text-sm font-light italic text-slate-300/75">US EPA Index</span>
        </div>

        {/* Gradient Scale Bar */}
        <div className="mt-4">
          <div
            className="relative h-2 w-full rounded-full"
            style={{
              background:
                'linear-gradient(90deg, #34d399 0%, #fbbf24 25%, #fb923c 50%, #f87171 72%, #c084fc 88%, #e11d48 100%)',
            }}
          >
            {aqiValue !== null && (
              <span
                className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#081122] bg-white shadow-[0_0_12px_rgba(255,255,255,0.75)] transition-all duration-700 ease-out"
                style={{ left: `${markerPct}%` }}
              />
            )}
          </div>
          <div className="mt-2 flex justify-between text-[11px] font-light tracking-wide text-slate-300/65">
            <span>0 Good</span>
            <span>100 Moderate</span>
            <span>200+ Unhealthy</span>
          </div>
        </div>

        <p className="mt-3 text-sm font-light leading-relaxed text-slate-200/85">
          {category.advice}
        </p>
      </div>

      {/* Pollutant Breakdown */}
      {pollutants.length > 0 && (
        <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-400/[0.10] pt-3.5 text-xs font-light sm:grid-cols-4">
          {pollutants.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-400/[0.08] bg-slate-900/40 px-3 py-2 transition-colors hover:border-sky-300/20 hover:bg-slate-800/55"
            >
              <dt className="text-[11px] tracking-wider text-slate-400">{item.label}</dt>
              <dd className="mt-0.5 font-normal text-white">{item.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
