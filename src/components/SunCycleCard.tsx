import { Sunrise, Sunset } from 'lucide-react';
import type { DailyPoint } from '../types/weather';
import { formatHourLabel, parseLocalDateTimeMinutes } from '../utils/formatters';

interface SunCycleCardProps {
  today: DailyPoint | undefined;
  currentLocalIso: string;
}

export function SunCycleCard({ today, currentLocalIso }: SunCycleCardProps) {
  if (!today) return null;

  const sunriseMin = parseLocalDateTimeMinutes(today.sunrise);
  const sunsetMin = parseLocalDateTimeMinutes(today.sunset);
  const currentMin = parseLocalDateTimeMinutes(currentLocalIso);

  const dayDurationMin = Math.max(sunsetMin - sunriseMin, 1);
  const progress = Math.min(1, Math.max(0, (currentMin - sunriseMin) / dayDurationMin));
  const isDaylight = currentMin >= sunriseMin && currentMin <= sunsetMin;

  // Semi-circle path coordinates: center (110, 92), radius 82
  const cx = 110;
  const cy = 92;
  const r = 82;
  const angleRad = Math.PI * (1 - progress);
  const sunX = cx + r * Math.cos(angleRad);
  const sunY = cy - r * Math.sin(angleRad);

  const hours = Math.floor(dayDurationMin / 60);
  const mins = dayDurationMin % 60;

  let countdownText = 'Nighttime horizon';
  if (isDaylight) {
    const rem = Math.max(0, sunsetMin - currentMin);
    countdownText = `${Math.floor(rem / 60)}h ${rem % 60}m until sunset`;
  } else if (currentMin < sunriseMin) {
    const rem = Math.max(0, sunriseMin - currentMin);
    countdownText = `Sunrise in ${Math.floor(rem / 60)}h ${rem % 60}m`;
  }

  return (
    <section
      aria-label="Sunrise and sunset"
      className="glass-card glass-card-interactive animate-fade-in-up flex flex-col justify-between p-5 sm:p-6"
      style={{ animationDelay: '250ms' }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sunrise className="h-4 w-4 text-amber-300/90" aria-hidden="true" />
          <h3 className="text-xs font-normal uppercase tracking-[0.18em] text-slate-300/85">
            Solar Cycle
          </h3>
        </div>
        <span className="text-xs font-light italic text-slate-300/75">
          Daylight {hours}h {mins}m
        </span>
      </div>

      {/* Solar Arc Visualization */}
      <div className="my-2 flex flex-col items-center justify-center">
        <svg
          viewBox="0 0 220 110"
          className="h-28 w-full max-w-[245px]"
          role="img"
          aria-label={`Sun arc from sunrise at ${formatHourLabel(today.sunrise)} to sunset at ${formatHourLabel(today.sunset)}`}
        >
          <defs>
            <linearGradient id="sunArcGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#fef08a" stopOpacity="1" />
              <stop offset="100%" stopColor="#fb923c" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="sunFillGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Subtle warm daylight dome fill */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} Z`}
            fill="url(#sunFillGrad)"
          />

          {/* Horizon baseline */}
          <line
            x1="14"
            y1={cy}
            x2="206"
            y2={cy}
            stroke="rgba(148,163,184,0.18)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Full dashed arc */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="rgba(148,163,184,0.18)"
            strokeWidth="2"
            strokeDasharray="4 4"
          />

          {/* Lit daylight arc */}
          {isDaylight && progress > 0 && (
            <path
              d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${sunX.toFixed(1)} ${sunY.toFixed(1)}`}
              fill="none"
              stroke="url(#sunArcGrad)"
              strokeWidth="2.75"
              strokeLinecap="round"
            />
          )}

          {/* Sun marker */}
          {isDaylight ? (
            <g>
              <circle
                cx={sunX}
                cy={sunY}
                r="13"
                fill="rgba(251,191,36,0.22)"
                className="animate-pulse-soft"
              />
              <circle cx={sunX} cy={sunY} r="5.5" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.5" />
            </g>
          ) : (
            <circle
              cx={currentMin < sunriseMin ? cx - r : cx + r}
              cy={cy}
              r="4.5"
              fill="#64748b"
            />
          )}
        </svg>
        <p className="text-[11px] font-light tracking-wider text-amber-200/80">{countdownText}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 border-t border-slate-400/[0.10] pt-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/20 bg-amber-400/10">
            <Sunrise className="h-4 w-4 text-amber-300" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-light uppercase tracking-wider text-slate-300/75">
              Sunrise
            </p>
            <p className="font-display text-lg font-normal text-white">
              {formatHourLabel(today.sunrise)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 text-right">
          <div>
            <p className="text-[11px] font-light uppercase tracking-wider text-slate-300/75">
              Sunset
            </p>
            <p className="font-display text-lg font-normal text-white">
              {formatHourLabel(today.sunset)}
            </p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-orange-300/20 bg-orange-400/10">
            <Sunset className="h-4 w-4 text-orange-300" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
