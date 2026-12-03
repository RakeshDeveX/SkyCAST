import { useCallback, useMemo, useState } from 'react';
import { Info, WifiOff, X } from 'lucide-react';
import { AirQualityCard } from './components/AirQualityCard';
import { AnimatedBackdrop } from './components/AnimatedBackdrop';
import { CurrentHero } from './components/CurrentHero';
import { DailyForecast } from './components/DailyForecast';
import { ErrorState } from './components/ErrorState';
import { Footer } from './components/Footer';
import { HeaderBar } from './components/HeaderBar';
import { HourlyForecast } from './components/HourlyForecast';
import { MetricCardsGrid } from './components/MetricCardsGrid';
import { SavedCitiesBar } from './components/SavedCitiesBar';
import { SunCycleCard } from './components/SunCycleCard';
import { WeatherSkeleton } from './components/WeatherSkeleton';
import { useLocalTime } from './hooks/useLocalTime';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useWeather } from './hooks/useWeather';
import {
  loadSavedCities,
  loadUnitPreferences,
  saveSavedCities,
  saveUnitPreferences,
} from './services/storage';
import type { CityLocation, TempUnit, UnitPreferences, WindUnit } from './types/weather';
import { getWeatherTheme } from './utils/theme';
import { getWmoWeatherInfo } from './utils/wmo';

function isSameCity(a: CityLocation, b: CityLocation): boolean {
  return (
    a.id === b.id ||
    (Math.abs(a.latitude - b.latitude) < 0.02 && Math.abs(a.longitude - b.longitude) < 0.02)
  );
}

export default function App() {
  const [units, setUnits] = useState<UnitPreferences>(() => loadUnitPreferences());
  const [savedCities, setSavedCities] = useState<CityLocation[]>(() => loadSavedCities());

  const {
    activeCity,
    weather,
    loading,
    refreshing,
    locating,
    error,
    locationNotice,
    dismissLocationNotice,
    selectCity,
    refresh,
    useCurrentLocation,
  } = useWeather();

  const isOnline = useOnlineStatus();
  const nowMs = useLocalTime(15000);

  const handleTempUnitChange = useCallback((temp: TempUnit) => {
    setUnits((prev) => {
      const next = { ...prev, temp };
      saveUnitPreferences(next);
      return next;
    });
  }, []);

  const handleWindUnitChange = useCallback((wind: WindUnit) => {
    setUnits((prev) => {
      const next = { ...prev, wind };
      saveUnitPreferences(next);
      return next;
    });
  }, []);

  const addOrPromoteCity = useCallback((city: CityLocation) => {
    setSavedCities((prev) => {
      const filtered = prev.filter((item) => !isSameCity(item, city));
      const next = [city, ...filtered].slice(0, 8);
      saveSavedCities(next);
      return next;
    });
  }, []);

  const handleSelectFromSearch = useCallback(
    (city: CityLocation) => {
      addOrPromoteCity(city);
      selectCity(city);
    },
    [addOrPromoteCity, selectCity]
  );

  const handleRemoveCity = useCallback((cityId: string) => {
    setSavedCities((prev) => {
      const next = prev.filter((item) => item.id !== cityId);
      saveSavedCities(next);
      return next;
    });
  }, []);

  const currentTargetCity = weather?.location ?? activeCity;

  const isActiveCitySaved = useMemo(() => {
    if (!currentTargetCity) return false;
    return savedCities.some((item) => isSameCity(item, currentTargetCity));
  }, [savedCities, currentTargetCity]);

  const handleToggleSaveActive = useCallback(() => {
    if (!currentTargetCity) return;
    setSavedCities((prev) => {
      const exists = prev.some((item) => isSameCity(item, currentTargetCity));
      const next = exists
        ? prev.filter((item) => !isSameCity(item, currentTargetCity))
        : [currentTargetCity, ...prev].slice(0, 8);
      saveSavedCities(next);
      return next;
    });
  }, [currentTargetCity]);

  const theme = useMemo(() => {
    if (!weather) {
      return getWeatherTheme('clear', false);
    }
    const { category } = getWmoWeatherInfo(weather.current.weatherCode);
    return getWeatherTheme(category, weather.current.isDay, weather.current.temperatureC);
  }, [weather]);

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden text-white">
      <AnimatedBackdrop theme={theme} />

      <HeaderBar
        units={units}
        onTempUnitChange={handleTempUnitChange}
        onWindUnitChange={handleWindUnitChange}
        onSelectCity={handleSelectFromSearch}
        onUseCurrentLocation={useCurrentLocation}
        onRefresh={refresh}
        locating={locating}
        refreshing={refreshing}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-3.5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8">
        {/* Offline Banner */}
        {!isOnline && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-300/20 bg-rose-500/12 px-4 py-3 text-sm text-rose-100 shadow-lg backdrop-blur-xl"
          >
            <div className="flex items-center gap-2.5">
              <WifiOff className="h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
              <span>
                You are currently offline. Live weather updates will resume once connectivity is
                restored.
              </span>
            </div>
          </div>
        )}

        {/* Geolocation Fallback / Permission Notice */}
        {locationNotice && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-2xl border border-sky-300/15 bg-sky-500/10 px-4 py-3 text-sm text-sky-100 shadow-lg backdrop-blur-xl"
          >
            <div className="flex items-center gap-2.5">
              <Info className="h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
              <span>{locationNotice}</span>
            </div>
            <button
              type="button"
              onClick={dismissLocationNotice}
              aria-label="Dismiss notice"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sky-200 transition hover:bg-sky-400/15 focus:outline-none focus:ring-2 focus:ring-sky-400/45"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Non-blocking Refresh Error Banner when cached weather exists */}
        {error && weather && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/20 bg-amber-500/12 px-4 py-3 text-sm text-amber-100 shadow-lg backdrop-blur-xl"
          >
            <span>Could not refresh live weather: {error}</span>
            <button
              type="button"
              onClick={refresh}
              className="rounded-xl border border-amber-300/25 bg-amber-400/18 px-3 py-1.5 text-xs font-normal tracking-wide text-white transition hover:bg-amber-400/28 focus:outline-none focus:ring-2 focus:ring-amber-300/50"
            >
              Retry
            </button>
          </div>
        )}

        {/* Saved / Recent Cities */}
        <SavedCitiesBar
          savedCities={savedCities}
          activeCity={currentTargetCity}
          isActiveCitySaved={isActiveCitySaved}
          onToggleSaveActive={handleToggleSaveActive}
          onSelectCity={selectCity}
          onRemoveCity={handleRemoveCity}
        />

        {/* Main Content States */}
        {loading && !weather ? (
          <WeatherSkeleton />
        ) : error && !weather ? (
          <ErrorState message={error} isOffline={!isOnline} onRetry={refresh} />
        ) : weather ? (
          <div className="space-y-5 sm:space-y-6">
            {/* Top Dashboard Row: Hero + 24-Hour Forecast */}
            <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <CurrentHero
                  weather={weather}
                  tempUnit={units.temp}
                  windUnit={units.wind}
                  nowMs={nowMs}
                />
              </div>
              <div className="min-w-0 lg:col-span-7">
                <HourlyForecast hourly={weather.hourly} tempUnit={units.temp} />
              </div>
            </div>

            {/* Middle Dashboard Row: 7-Day Forecast + AQI & Sunrise/Sunset */}
            <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <DailyForecast
                  daily={weather.daily}
                  currentTempC={weather.current.temperatureC}
                  tempUnit={units.temp}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
                <AirQualityCard airQuality={weather.airQuality} />
                <SunCycleCard
                  today={weather.daily[0]}
                  currentLocalIso={weather.current.time}
                />
              </div>
            </div>

            {/* Bottom Row: Detailed Atmospheric Cards */}
            <MetricCardsGrid
              current={weather.current}
              today={weather.daily[0]}
              tempUnit={units.temp}
              windUnit={units.wind}
            />
          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}
