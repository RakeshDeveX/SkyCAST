import type { CityLocation, UnitPreferences } from '../types/weather';

const UNITS_KEY = 'skycast_unit_preferences_v1';
const SAVED_CITIES_KEY = 'skycast_saved_cities_v1';
const LAST_CITY_KEY = 'skycast_last_city_v1';

const DEFAULT_UNITS: UnitPreferences = {
  temp: 'C',
  wind: 'kmh',
};

export function loadUnitPreferences(): UnitPreferences {
  try {
    const raw = localStorage.getItem(UNITS_KEY);
    if (!raw) return DEFAULT_UNITS;
    const parsed = JSON.parse(raw) as Partial<UnitPreferences>;
    return {
      temp: parsed.temp === 'F' ? 'F' : 'C',
      wind: parsed.wind === 'mph' ? 'mph' : 'kmh',
    };
  } catch {
    return DEFAULT_UNITS;
  }
}

export function saveUnitPreferences(prefs: UnitPreferences): void {
  try {
    localStorage.setItem(UNITS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function loadSavedCities(): CityLocation[] {
  try {
    const raw = localStorage.getItem(SAVED_CITIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CityLocation =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.latitude === 'number' &&
        typeof item.longitude === 'number'
    );
  } catch {
    return [];
  }
}

export function saveSavedCities(cities: CityLocation[]): void {
  try {
    localStorage.setItem(SAVED_CITIES_KEY, JSON.stringify(cities.slice(0, 10)));
  } catch {
    // Ignore storage errors
  }
}

export function loadLastCity(): CityLocation | null {
  try {
    const raw = localStorage.getItem(LAST_CITY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CityLocation>;
    if (
      typeof parsed.id === 'string' &&
      typeof parsed.name === 'string' &&
      typeof parsed.latitude === 'number' &&
      typeof parsed.longitude === 'number'
    ) {
      return parsed as CityLocation;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveLastCity(city: CityLocation): void {
  try {
    localStorage.setItem(LAST_CITY_KEY, JSON.stringify(city));
  } catch {
    // Ignore storage errors
  }
}
