import { Droplets } from 'lucide-react';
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
import type { TempUnit } from '../types/weather';
import { formatTemp } from '../utils/formatters';

export interface HourlyChartDatum {
  label: string;
  fullTime: string;
  temp: number;
  tempC: number;
  precipChance: number;
  precipRaw: number | null;
  condition: string;
}

interface HourlyTrendChartProps {
  chartData: HourlyChartDatum[];
  isRainMode: boolean;
  selectedChartLabel?: string;
  tempUnit: TempUnit;
}

const SLIM_SERIF = '"Newsreader", "Times New Roman", Times, serif';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: HourlyChartDatum }>;
  tempUnit: TempUnit;
}

function HourlyChartTooltip({ active, payload, tempUnit }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div
      style={{ fontFamily: SLIM_SERIF }}
      className="rounded-2xl border border-sky-300/[0.14] bg-[#071126]/95 px-3.5 py-2.5 text-sm font-light text-white shadow-2xl"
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

/**
 * Lazy-loaded Recharts trend graph for the 24-hour forecast so mobile initial load stays lightweight.
 */
export default function HourlyTrendChart({
  chartData,
  isRainMode,
  selectedChartLabel,
  tempUnit,
}: HourlyTrendChartProps) {
  const isTouchDevice =
    typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

  return (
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
          isAnimationActive={!isTouchDevice}
          animationDuration={450}
          activeDot={{
            r: 5,
            fill: isRainMode ? '#22d3ee' : '#7dd3fc',
            stroke: '#ffffff',
            strokeWidth: 1.5,
          }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
