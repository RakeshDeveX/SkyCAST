import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_FALLBACK_CITY, reverseGeocode } from '../services/geocodingApi';
import { loadLastCity, saveLastCity } from '../services/storage';
import { fetchWeatherBundle } from '../services/weatherApi';
import type { CityLocation, WeatherBundle } from '../types/weather';

const AUTO_REFRESH_MS = 10 * 60 * 1000;

export interface UseWeatherResult {
  activeCity: CityLocation | null;
  weather: WeatherBundle | null;
  loading: boolean;
  refreshing: boolean;
  locating: boolean;
  error: string | null;
  locationNotice: string | null;
  dismissLocationNotice: () => void;
  selectCity: (city: CityLocation) => void;
  refresh: () => void;
  useCurrentLocation: () => void;
}

function getBrowserPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 7500,
      maximumAge: 5 * 60 * 1000,
    });
  });
}

export function useWeather(): UseWeatherResult {
  const [activeCity, setActiveCity] = useState<CityLocation | null>(null);
  const [weather, setWeather] = useState<WeatherBundle | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [locating, setLocating] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);

  const weatherAbortRef = useRef<AbortController | null>(null);
  const geoAbortRef = useRef<AbortController | null>(null);
  const activeCityRef = useRef<CityLocation | null>(null);
  const weatherRef = useRef<WeatherBundle | null>(null);

  activeCityRef.current = activeCity;
  weatherRef.current = weather;

  const loadWeatherForCity = useCallback(
    async (city: CityLocation, options: { forceRefresh?: boolean; isManualRefresh?: boolean } = {}) => {
      const { forceRefresh = false, isManualRefresh = false } = options;

      weatherAbortRef.current?.abort();
      const controller = new AbortController();
      weatherAbortRef.current = controller;

      const hasExistingWeather = Boolean(weatherRef.current);
      if (isManualRefresh && hasExistingWeather) {
        setRefreshing(true);
      } else if (!hasExistingWeather || activeCityRef.current?.id !== city.id) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError(null);

      try {
        const bundle = await fetchWeatherBundle(city, {
          signal: controller.signal,
          forceRefresh,
        });
        if (controller.signal.aborted) return;

        setWeather(bundle);
        setActiveCity(bundle.location);
        saveLastCity(bundle.location);
        setError(null);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message =
          !navigator.onLine
            ? 'You appear to be offline. Reconnect to the internet to fetch live weather.'
            : err instanceof Error
              ? err.message
              : 'Unable to load live weather data right now.';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    []
  );

  const resolveUserLocation = useCallback(
    async (isInitialLoad: boolean) => {
      geoAbortRef.current?.abort();
      const controller = new AbortController();
      geoAbortRef.current = controller;

      setLocating(true);
      if (!isInitialLoad) {
        setLocationNotice(null);
      }

      try {
        const pos = await getBrowserPosition();
        if (controller.signal.aborted) return;

        // If initial fallback/cached city is already near the detected coordinates, skip redundant API calls
        const currentCity = activeCityRef.current;
        if (
          isInitialLoad &&
          currentCity &&
          Math.abs(currentCity.latitude - pos.coords.latitude) < 0.05 &&
          Math.abs(currentCity.longitude - pos.coords.longitude) < 0.05
        ) {
          setLocationNotice(null);
          return;
        }

        const city = await reverseGeocode(
          pos.coords.latitude,
          pos.coords.longitude,
          controller.signal
        );
        if (controller.signal.aborted) return;

        setLocationNotice(null);
        await loadWeatherForCity(city, { forceRefresh: !isInitialLoad });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }

        const geoErr = err as GeolocationPositionError | Error;
        const isDenied =
          typeof geoErr === 'object' &&
          geoErr !== null &&
          'code' in geoErr &&
          geoErr.code === 1;

        if (isInitialLoad) {
          const fallback = loadLastCity() ?? DEFAULT_FALLBACK_CITY;
          if (isDenied) {
            setLocationNotice(
              `Location access was declined. Showing live weather for ${fallback.name}.`
            );
          }
          // Only fetch fallback if initial load hasn't already started loading it
          if (!activeCityRef.current) {
            await loadWeatherForCity(fallback);
          }
        } else {
          setLocationNotice(
            isDenied
              ? 'Location permission is blocked in your browser. Search for a city above or allow location access.'
              : 'Could not detect your current location. Please search for a city instead.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLocating(false);
        }
      }
    },
    [loadWeatherForCity]
  );

  // Initial load: render cached/default city immediately without blocking on mobile GPS timeout
  useEffect(() => {
    const initialFallback = loadLastCity() ?? DEFAULT_FALLBACK_CITY;
    setActiveCity(initialFallback);
    activeCityRef.current = initialFallback;
    void loadWeatherForCity(initialFallback);
    void resolveUserLocation(true);

    return () => {
      weatherAbortRef.current?.abort();
      geoAbortRef.current?.abort();
    };
  }, [loadWeatherForCity, resolveUserLocation]);

  // Auto-refresh every 10 minutes
  useEffect(() => {
    const interval = window.setInterval(() => {
      const current = activeCityRef.current;
      if (current && navigator.onLine) {
        void loadWeatherForCity(current, { forceRefresh: true, isManualRefresh: true });
      }
    }, AUTO_REFRESH_MS);

    return () => {
      window.clearInterval(interval);
    };
  }, [loadWeatherForCity]);

  const selectCity = useCallback(
    (city: CityLocation) => {
      geoAbortRef.current?.abort();
      setLocating(false);
      setLocationNotice(null);
      setActiveCity(city);
      void loadWeatherForCity(city);
    },
    [loadWeatherForCity]
  );

  const refresh = useCallback(() => {
    const current = activeCityRef.current ?? DEFAULT_FALLBACK_CITY;
    void loadWeatherForCity(current, { forceRefresh: true, isManualRefresh: true });
  }, [loadWeatherForCity]);

  const useCurrentLocation = useCallback(() => {
    void resolveUserLocation(false);
  }, [resolveUserLocation]);

  const dismissLocationNotice = useCallback(() => {
    setLocationNotice(null);
  }, []);

  return {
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
  };
}
