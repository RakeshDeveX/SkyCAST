import type { CityLocation, OpenMeteoGeocodingResponse } from '../types/weather';

const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search';
const REVERSE_GEOCODING_ENDPOINT = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

export const DEFAULT_FALLBACK_CITY: CityLocation = {
  id: '5128581',
  name: 'New York',
  country: 'United States',
  admin1: 'New York',
  countryCode: 'US',
  latitude: 40.71427,
  longitude: -74.00597,
  timezone: 'America/New_York',
};

export async function searchCities(query: string, signal?: AbortSignal): Promise<CityLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = new URL(GEOCODING_ENDPOINT);
  url.searchParams.set('name', trimmed);
  url.searchParams.set('count', '8');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new Error(`City search failed (${response.status})`);
  }

  const data = (await response.json()) as OpenMeteoGeocodingResponse;
  if (!data.results || !Array.isArray(data.results)) {
    return [];
  }

  return data.results.map((item) => ({
    id: String(item.id),
    name: item.name,
    country: item.country ?? '',
    admin1: item.admin1,
    countryCode: item.country_code,
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone,
  }));
}

interface BigDataCloudReverseResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryName?: string;
  countryCode?: string;
}

export async function reverseGeocode(
  latitude: number,
  longitude: number,
  signal?: AbortSignal
): Promise<CityLocation> {
  const baseCity: CityLocation = {
    id: `geo-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
    name: 'Current Location',
    country: '',
    latitude,
    longitude,
    isCurrentLocation: true,
  };

  try {
    const url = new URL(REVERSE_GEOCODING_ENDPOINT);
    url.searchParams.set('latitude', latitude.toString());
    url.searchParams.set('longitude', longitude.toString());
    url.searchParams.set('localityLanguage', 'en');

    const response = await fetch(url.toString(), { signal });
    if (!response.ok) return baseCity;

    const data = (await response.json()) as BigDataCloudReverseResponse;
    const resolvedName =
      data.city?.trim() ||
      data.locality?.trim() ||
      data.principalSubdivision?.trim() ||
      'Current Location';

    return {
      ...baseCity,
      name: resolvedName,
      admin1:
        data.principalSubdivision && data.principalSubdivision !== resolvedName
          ? data.principalSubdivision
          : undefined,
      country: data.countryName ?? '',
      countryCode: data.countryCode,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    return baseCity;
  }
}
