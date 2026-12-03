import { CloudSun, LocateFixed, RefreshCw } from 'lucide-react';
import type { CityLocation, TempUnit, UnitPreferences, WindUnit } from '../types/weather';
import { SearchBar } from './SearchBar';

interface HeaderBarProps {
  units: UnitPreferences;
  onTempUnitChange: (unit: TempUnit) => void;
  onWindUnitChange: (unit: WindUnit) => void;
  onSelectCity: (city: CityLocation) => void;
  onUseCurrentLocation: () => void;
  onRefresh: () => void;
  locating: boolean;
  refreshing: boolean;
}

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedToggleProps<T extends string> {
  ariaLabel: string;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
  itemPaddingClass?: string;
}

function SegmentedToggle<T extends string>({
  ariaLabel,
  value,
  options,
  onChange,
  itemPaddingClass = 'px-3',
}: SegmentedToggleProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex min-h-[40px] items-center rounded-2xl bg-slate-900/60 p-1 shadow-md sm:min-h-[42px]"
    >
      {options.map((opt) => {
        const isActive = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={isActive}
            className={`min-h-[30px] rounded-xl ${itemPaddingClass} text-xs font-light tracking-wide transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-sky-400/35 sm:min-h-[32px] sm:text-sm ${
              isActive
                ? 'bg-sky-400/22 font-normal text-white shadow-sm'
                : 'text-slate-300/80 hover:text-white'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

const TEMP_OPTIONS: readonly SegmentedOption<TempUnit>[] = [
  { value: 'C', label: '°C' },
  { value: 'F', label: '°F' },
];

const WIND_OPTIONS: readonly SegmentedOption<WindUnit>[] = [
  { value: 'kmh', label: 'km/h' },
  { value: 'mph', label: 'mph' },
];

const ACTION_BTN_CLASS =
  'items-center justify-center rounded-2xl bg-slate-900/60 text-sm font-light shadow-md transition-all duration-200 hover:bg-slate-800/75 active:scale-95 focus:outline-none focus:ring-2 focus:ring-sky-400/35 disabled:opacity-60';

export function HeaderBar({
  units,
  onTempUnitChange,
  onWindUnitChange,
  onSelectCity,
  onUseCurrentLocation,
  onRefresh,
  locating,
  refreshing,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-400/[0.06] bg-[#040a18]/92 shadow-[0_12px_36px_-18px_rgba(2,6,20,0.85)] transition-colors duration-500 sm:bg-[#040a18]/82 sm:backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-3.5 py-2.5 sm:gap-3 sm:px-6 sm:py-3.5 lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:px-8">
        {/* Brand + Mobile Quick Actions */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="group relative flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400/20 via-indigo-500/15 to-slate-900/60 shadow-md transition-transform duration-300 hover:scale-105 sm:h-10 sm:w-10">
              <CloudSun
                className="h-4 w-4 text-sky-200 transition-transform duration-500 group-hover:rotate-6 sm:h-5 sm:w-5"
                aria-hidden="true"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-xl font-normal tracking-wider text-white sm:text-[26px]">
                  SkyCAST
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/12 px-2 py-0.5 text-[10px] font-normal uppercase tracking-[0.16em] text-emerald-200/90">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
                  Live
                </span>
              </div>
              <p className="text-[10px] font-light uppercase tracking-[0.18em] text-slate-300/65 sm:text-[11px] sm:tracking-[0.2em]">
                Global Atmospheric Observatory
              </p>
            </div>
          </div>

          {/* Mobile quick action buttons */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={onUseCurrentLocation}
              disabled={locating}
              aria-label="Use my current location"
              title="Use my current location"
              className={`flex min-h-[40px] min-w-[40px] px-2.5 text-sky-200 ${ACTION_BTN_CLASS}`}
            >
              <LocateFixed className={`h-4 w-4 ${locating ? 'animate-pulse' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              aria-label="Refresh weather data"
              title="Refresh weather data"
              className={`flex min-h-[40px] min-w-[40px] px-2.5 text-slate-100 ${ACTION_BTN_CLASS}`}
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin text-sky-300' : ''}`} />
            </button>
          </div>
        </div>

        {/* Search + Desktop/Tablet Controls */}
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center lg:max-w-3xl lg:justify-end">
          <div className="w-full sm:flex-1 lg:max-w-md">
            <SearchBar onSelectCity={onSelectCity} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
            <button
              type="button"
              onClick={onUseCurrentLocation}
              disabled={locating}
              aria-label="Use my current location"
              className={`hidden min-h-[42px] gap-2 px-3.5 tracking-wide text-sky-100 lg:inline-flex ${ACTION_BTN_CLASS}`}
            >
              <LocateFixed className={`h-4 w-4 text-sky-300 ${locating ? 'animate-pulse' : ''}`} />
              <span>{locating ? 'Locating…' : 'My Location'}</span>
            </button>

            <SegmentedToggle
              ariaLabel="Temperature unit"
              value={units.temp}
              options={TEMP_OPTIONS}
              onChange={onTempUnitChange}
            />

            <SegmentedToggle
              ariaLabel="Wind speed unit"
              value={units.wind}
              options={WIND_OPTIONS}
              onChange={onWindUnitChange}
              itemPaddingClass="px-2.5"
            />

            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              aria-label="Refresh live weather"
              title="Refresh live weather"
              className={`hidden min-h-[42px] min-w-[42px] text-slate-100 lg:inline-flex ${ACTION_BTN_CLASS}`}
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin text-sky-300' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
