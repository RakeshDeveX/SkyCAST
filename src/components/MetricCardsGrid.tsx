import {
  Cloud,
  Compass,
  Droplets,
  Eye,
  Gauge,
  Sun,
  Thermometer,
  Umbrella,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { CurrentWeather, DailyPoint, TempUnit, WindUnit } from '../types/weather';
import {
  formatTemp,
  formatVisibility,
  formatWindSpeed,
  getCompassDirection,
  getUvCategory,
} from '../utils/formatters';
import { calculateDewPointC, getDewPointComfort } from '../utils/insights';

interface MetricCardsGridProps {
  current: CurrentWeather;
  today: DailyPoint | undefined;
  tempUnit: TempUnit;
  windUnit: WindUnit;
}

interface MetricTileProps {
  title: string;
  icon: LucideIcon;
  iconClass: string;
  delayMs: number;
  footer: string;
  children: ReactNode;
}

function MetricTile({
  title,
  icon: Icon,
  iconClass,
  delayMs,
  footer,
  children,
}: MetricTileProps) {
  return (
    <article
      className="glass-card glass-card-interactive animate-fade-in-up flex flex-col justify-between p-4 sm:p-5"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="flex items-center gap-1.5 text-slate-300/80 sm:gap-2">
        <Icon className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${iconClass}`} aria-hidden="true" />
        <h3 className="text-[10px] font-normal uppercase tracking-[0.14em] sm:text-[11px] sm:tracking-[0.16em]">
          {title}
        </h3>
      </div>
      <div className="mt-2.5 sm:mt-3">{children}</div>
      <p className="mt-2 text-[11px] font-light leading-relaxed text-slate-300/75 sm:text-xs">
        {footer}
      </p>
    </article>
  );
}

function WindCompassDial({ degrees }: { degrees: number }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-11 w-11 shrink-0 sm:h-14 sm:w-14"
      aria-hidden="true"
    >
      <circle
        cx="32"
        cy="32"
        r="27"
        fill="rgba(15, 23, 42, 0.45)"
        stroke="rgba(148, 163, 184, 0.16)"
        strokeWidth="1"
      />
      <circle
        cx="32"
        cy="32"
        r="22"
        fill="none"
        stroke="rgba(148, 163, 184, 0.18)"
        strokeWidth="1"
        strokeDasharray="2 3"
      />
      <text x="32" y="13" textAnchor="middle" fill="#94a3b8" fontSize="7">
        N
      </text>
      <text x="53" y="34.5" textAnchor="middle" fill="#64748b" fontSize="6.5">
        E
      </text>
      <text x="32" y="55" textAnchor="middle" fill="#64748b" fontSize="6.5">
        S
      </text>
      <text x="11" y="34.5" textAnchor="middle" fill="#64748b" fontSize="6.5">
        W
      </text>
      <g
        style={{
          transform: `rotate(${degrees}deg)`,
          transformOrigin: '32px 32px',
          transition: 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <polygon points="32,16 36,33 32,30 28,33" fill="#7dd3fc" />
        <polygon points="32,46 35,34 32,36 29,34" fill="rgba(148, 163, 184, 0.4)" />
        <circle cx="32" cy="32" r="2.2" fill="#e0f2fe" />
      </g>
    </svg>
  );
}

function BarometerArc({ hpa }: { hpa: number }) {
  const clamped = Math.min(1040, Math.max(980, hpa));
  const ratio = (clamped - 980) / 60;
  const cx = 36;
  const cy = 36;
  const r = 26;
  const angle = Math.PI * (1 - ratio);
  const dotX = cx + r * Math.cos(angle);
  const dotY = cy - r * Math.sin(angle);

  return (
    <svg viewBox="0 0 72 42" className="h-8 w-12 shrink-0 sm:h-10 sm:w-16" aria-hidden="true">
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none"
        stroke="rgba(148, 163, 184, 0.18)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${dotX.toFixed(1)} ${dotY.toFixed(1)}`}
        fill="none"
        stroke="#818cf8"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx={dotX} cy={dotY} r="3.5" fill="#e0e7ff" />
    </svg>
  );
}

function getFeelsDescription(apparentC: number, actualC: number): string {
  const diff = Math.round(apparentC - actualC);
  if (Math.abs(diff) <= 1) return 'Matches the actual air temperature.';
  return diff > 1 ? 'Humidity or sunlight adds warmth.' : 'Breeze creates a cooler sensation.';
}

function getPressureNote(pressureHpa: number): string {
  if (pressureHpa >= 1020) return 'High pressure — calm, settled skies.';
  if (pressureHpa <= 1005) return 'Low pressure — unsettled weather.';
  return 'Steady sea-level barometric pressure.';
}

function getVisibilityNote(meters: number | null): string {
  if (meters === null) return 'Visibility data unavailable.';
  if (meters >= 10000) return 'Clear, unobstructed horizon.';
  if (meters >= 4000) return 'Light atmospheric mist or haze.';
  return 'Reduced visibility conditions.';
}

function getCloudNote(cloudCover: number): string {
  if (cloudCover >= 80) return 'Dense overcast cloud canopy.';
  if (cloudCover >= 35) return 'Broken, drifting cloud layers.';
  return 'Open, predominantly clear sky.';
}

export function MetricCardsGrid({
  current,
  today,
  tempUnit,
  windUnit,
}: MetricCardsGridProps) {
  const uvValue = current.uvIndex;
  const uvInfo = getUvCategory(uvValue);
  const uvPct = uvValue !== null ? Math.min(100, Math.max(4, (uvValue / 11) * 100)) : 0;
  const windDir = getCompassDirection(current.windDirectionDeg);
  const dewPointC = calculateDewPointC(current.temperatureC, current.humidity);

  return (
    <section aria-label="Detailed atmospheric metrics">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <MetricTile
          title="Feels Like"
          icon={Thermometer}
          iconClass="text-sky-300/90"
          delayMs={280}
          footer={getFeelsDescription(current.apparentTemperatureC, current.temperatureC)}
        >
          <p className="font-display text-3xl font-light text-white sm:text-4xl">
            {formatTemp(current.apparentTemperatureC, tempUnit)}
          </p>
        </MetricTile>

        <MetricTile
          title="Humidity"
          icon={Droplets}
          iconClass="text-cyan-300/90"
          delayMs={320}
          footer={`Dew point ${formatTemp(dewPointC, tempUnit)} · ${getDewPointComfort(dewPointC)}`}
        >
          <p className="font-display text-3xl font-light text-white sm:text-4xl">
            {Math.round(current.humidity)}%
          </p>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-400/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300 transition-all duration-700"
              style={{ width: `${Math.min(100, Math.max(4, current.humidity))}%` }}
            />
          </div>
        </MetricTile>

        <MetricTile
          title="Wind"
          icon={Compass}
          iconClass="text-sky-300/90"
          delayMs={360}
          footer="10m surface wind vector"
        >
          <div className="flex items-center justify-between gap-1.5 sm:gap-2">
            <div className="min-w-0">
              <p className="font-display text-2xl font-light text-white sm:text-4xl">
                {formatWindSpeed(current.windSpeedKmh, windUnit)}
              </p>
              <p className="mt-0.5 truncate text-[11px] font-light text-sky-200/90 sm:text-xs">
                From {windDir} ({Math.round(current.windDirectionDeg)}°)
              </p>
            </div>
            <WindCompassDial degrees={current.windDirectionDeg} />
          </div>
        </MetricTile>

        <MetricTile
          title="UV Index"
          icon={Sun}
          iconClass="text-amber-300/90"
          delayMs={400}
          footer={
            today?.uvIndexMax !== null && today?.uvIndexMax !== undefined
              ? `Today's peak UV: ${today.uvIndexMax.toFixed(1).replace(/\.0$/, '')}`
              : 'Hourly UV measurement'
          }
        >
          <div className="flex items-baseline gap-2">
            <p className="font-display text-3xl font-light text-white sm:text-4xl">
              {uvValue !== null ? uvValue.toFixed(1).replace(/\.0$/, '') : '—'}
            </p>
            <span className={`text-xs font-light italic sm:text-sm ${uvInfo.colorClass}`}>
              {uvInfo.label}
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-400/15">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${uvPct}%`, backgroundColor: uvInfo.barColor }}
            />
          </div>
        </MetricTile>

        <MetricTile
          title="Pressure"
          icon={Gauge}
          iconClass="text-indigo-300/90"
          delayMs={440}
          footer={getPressureNote(current.pressureHpa)}
        >
          <div className="flex items-center justify-between gap-1.5 sm:gap-2">
            <p className="font-display text-2xl font-light text-white sm:text-4xl">
              {Math.round(current.pressureHpa)}{' '}
              <span className="font-sans text-xs font-light text-slate-300/80 sm:text-sm">
                hPa
              </span>
            </p>
            <BarometerArc hpa={current.pressureHpa} />
          </div>
        </MetricTile>

        <MetricTile
          title="Visibility"
          icon={Eye}
          iconClass="text-cyan-300/90"
          delayMs={480}
          footer={getVisibilityNote(current.visibilityMeters)}
        >
          <p className="font-display text-3xl font-light text-white sm:text-4xl">
            {formatVisibility(current.visibilityMeters, windUnit)}
          </p>
        </MetricTile>

        <MetricTile
          title="Cloud Cover"
          icon={Cloud}
          iconClass="text-slate-200/90"
          delayMs={520}
          footer={getCloudNote(current.cloudCover)}
        >
          <p className="font-display text-3xl font-light text-white sm:text-4xl">
            {Math.round(current.cloudCover)}%
          </p>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-400/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-slate-400 to-slate-200 transition-all duration-700"
              style={{ width: `${Math.min(100, Math.max(4, current.cloudCover))}%` }}
            />
          </div>
        </MetricTile>

        <MetricTile
          title="Precipitation"
          icon={Umbrella}
          iconClass="text-sky-300/90"
          delayMs={560}
          footer={
            today?.precipitationProbabilityMax !== null &&
            today?.precipitationProbabilityMax !== undefined
              ? `Today's rain chance: ${today.precipitationProbabilityMax}%`
              : 'Current hourly rainfall'
          }
        >
          <p className="font-display text-3xl font-light text-white sm:text-4xl">
            {current.precipitationMm.toFixed(1)}{' '}
            <span className="font-sans text-xs font-light text-slate-300/80 sm:text-sm">mm</span>
          </p>
        </MetricTile>
      </div>
    </section>
  );
}
