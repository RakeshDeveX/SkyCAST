import type {
  AirQualityData,
  CityLocation,
  DailyPoint,
  HourlyPoint,
  OpenMeteoAirQualityResponse,
  OpenMeteoForecastResponse,
  WeatherBundle,
} from '../types/weather';

const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';
const AIR_QUALITY_ENDPOINT = 'https://air-quality-api.open-meteo.com/v1/air-quality';

const CACHE_TTL_MS = 3 * 60 * 1000;

interface CacheEntry {
  data: WeatherBundle;
  expiresAt: number;
}

const weatherCache = new Map<string, CacheEntry>();

function getCacheKey(lat: number, lon: number): string {
  return `${lat.toFixed(3)},${lon.toFixed(3)}`;
}

function findCurrentHourIndex(hourlyTimes: string[], currentIsoTime: string): number {
  const hourPrefix = currentIsoTime.slice(0, 13);
  const exactIdx = hourlyTimes.findIndex((t) => t.slice(0, 13) === hourPrefix);
  if (exactIdx !== -1) return exactIdx;

  const nextIdx = hourlyTimes.findIndex((t) => t >= currentIsoTime);
  return nextIdx !== -1 ? nextIdx : 0;
}

function mapForecastAndAqi(
  location: CityLocation,
  forecast: OpenMeteoForecastResponse,
  aqiResponse: OpenMeteoAirQualityResponse | null
): WeatherBundle {
  const currentHourIndex = findCurrentHourIndex(forecast.hourly.time, forecast.current.time);

  const hourly: HourlyPoint[] = forecast.hourly.time
    .slice(currentHourIndex, currentHourIndex + 24)
    .map((time, offset) => {
      const idx = currentHourIndex + offset;
      return {
        time,
        temperatureC: forecast.hourly.temperature_2m[idx],
        weatherCode: forecast.hourly.weather_code[idx],
        precipitationProbability: forecast.hourly.precipitation_probability?.[idx] ?? null,
        isDay: (forecast.hourly.is_day?.[idx] ?? 1) === 1,
      };
    });

  const daily: DailyPoint[] = forecast.daily.time.map((date, idx) => ({
    date,
    weatherCode: forecast.daily.weather_code[idx],
    tempMaxC: forecast.daily.temperature_2m_max[idx],
    tempMinC: forecast.daily.temperature_2m_min[idx],
    sunrise: forecast.daily.sunrise[idx],
    sunset: forecast.daily.sunset[idx],
    uvIndexMax: forecast.daily.uv_index_max?.[idx] ?? null,
    precipitationProbabilityMax: forecast.daily.precipitation_probability_max?.[idx] ?? null,
    precipitationSumMm: forecast.daily.precipitation_sum?.[idx] ?? null,
  }));

  const currentVisibility = forecast.hourly.visibility?.[currentHourIndex] ?? null;
  const currentUv = forecast.hourly.uv_index?.[currentHourIndex] ?? null;

  const airQuality: AirQualityData | null = aqiResponse?.current
    ? {
        usAqi: aqiResponse.current.us_aqi ?? null,
        pm25: aqiResponse.current.pm2_5 ?? null,
        pm10: aqiResponse.current.pm10 ?? null,
        ozone: aqiResponse.current.ozone ?? null,
        nitrogenDioxide: aqiResponse.current.nitrogen_dioxide ?? null,
      }
    : null;

  const resolvedLocation: CityLocation =
    location.name === 'Current Location' && forecast.timezone
      ? {
          ...location,
          name: forecast.timezone.split('/').pop()?.replace(/_/g, ' ') || location.name,
          timezone: forecast.timezone,
        }
      : {
          ...location,
          timezone: location.timezone ?? forecast.timezone,
        };

  return {
    location: resolvedLocation,
    timezone: forecast.timezone,
    timezoneAbbreviation: forecast.timezone_abbreviation,
    utcOffsetSeconds: forecast.utc_offset_seconds,
    current: {
      time: forecast.current.time,
      temperatureC: forecast.current.temperature_2m,
      apparentTemperatureC: forecast.current.apparent_temperature,
      humidity: forecast.current.relative_humidity_2m,
      isDay: forecast.current.is_day === 1,
      precipitationMm: forecast.current.precipitation,
      weatherCode: forecast.current.weather_code,
      cloudCover: forecast.current.cloud_cover,
      pressureHpa: forecast.current.pressure_msl,
      windSpeedKmh: forecast.current.wind_speed_10m,
      windDirectionDeg: forecast.current.wind_direction_10m,
      visibilityMeters: currentVisibility,
      uvIndex: currentUv,
    },
    hourly,
    daily,
    airQuality,
    fetchedAt: Date.now(),
  };
}

export async function fetchWeatherBundle(
  location: CityLocation,
  options: { signal?: AbortSignal; forceRefresh?: boolean } = {}
): Promise<WeatherBundle> {
  const { signal, forceRefresh = false } = options;
  const cacheKey = getCacheKey(location.latitude, location.longitude);

  if (!forceRefresh) {
    const cached = weatherCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return {
        ...cached.data,
        location: { ...cached.data.location, ...location, timezone: cached.data.timezone },
      };
    }
  }

  const forecastUrl = new URL(FORECAST_ENDPOINT);
  forecastUrl.searchParams.set('latitude', location.latitude.toString());
  forecastUrl.searchParams.set('longitude', location.longitude.toString());
  forecastUrl.searchParams.set(
    'current',
    [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'wind_speed_10m',
      'wind_direction_10m',
    ].join(',')
  );
  forecastUrl.searchParams.set(
    'hourly',
    ['temperature_2m', 'weather_code', 'precipitation_probability', 'visibility', 'uv_index', 'is_day'].join(',')
  );
  forecastUrl.searchParams.set(
    'daily',
    [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_probability_max',
      'precipitation_sum',
    ].join(',')
  );
  forecastUrl.searchParams.set('temperature_unit', 'celsius');
  forecastUrl.searchParams.set('wind_speed_unit', 'kmh');
  forecastUrl.searchParams.set('precipitation_unit', 'mm');
  forecastUrl.searchParams.set('timezone', 'auto');
  forecastUrl.searchParams.set('forecast_days', '7');

  const aqiUrl = new URL(AIR_QUALITY_ENDPOINT);
  aqiUrl.searchParams.set('latitude', location.latitude.toString());
  aqiUrl.searchParams.set('longitude', location.longitude.toString());
  aqiUrl.searchParams.set('current', 'us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide');
  aqiUrl.searchParams.set('timezone', 'auto');

  const [forecastResult, aqiResult] = await Promise.allSettled([
    fetch(forecastUrl.toString(), { signal }).then(async (res) => {
      if (!res.ok) {
        throw new Error(`Forecast service returned ${res.status}`);
      }
      return (await res.json()) as OpenMeteoForecastResponse;
    }),
    fetch(aqiUrl.toString(), { signal }).then(async (res) => {
      if (!res.ok) return null;
      return (await res.json()) as OpenMeteoAirQualityResponse;
    }),
  ]);

  if (forecastResult.status === 'rejected') {
    throw forecastResult.reason;
  }

  const aqiData = aqiResult.status === 'fulfilled' ? aqiResult.value : null;
  const bundle = mapForecastAndAqi(location, forecastResult.value, aqiData);

  weatherCache.set(cacheKey, {
    data: bundle,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return bundle;
}
