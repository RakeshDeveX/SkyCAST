export type TempUnit = 'C' | 'F';
export type WindUnit = 'kmh' | 'mph';

export interface UnitPreferences {
  temp: TempUnit;
  wind: WindUnit;
}

export interface CityLocation {
  id: string;
  name: string;
  country: string;
  admin1?: string;
  countryCode?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  isCurrentLocation?: boolean;
}

export type WeatherCategory =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'storm';

export interface CurrentWeather {
  time: string;
  temperatureC: number;
  apparentTemperatureC: number;
  humidity: number;
  isDay: boolean;
  precipitationMm: number;
  weatherCode: number;
  cloudCover: number;
  pressureHpa: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  visibilityMeters: number | null;
  uvIndex: number | null;
}

export interface HourlyPoint {
  time: string;
  temperatureC: number;
  weatherCode: number;
  precipitationProbability: number | null;
  isDay: boolean;
}

export interface DailyPoint {
  date: string;
  weatherCode: number;
  tempMaxC: number;
  tempMinC: number;
  sunrise: string;
  sunset: string;
  uvIndexMax: number | null;
  precipitationProbabilityMax: number | null;
  precipitationSumMm: number | null;
}

export interface AirQualityData {
  usAqi: number | null;
  pm25: number | null;
  pm10: number | null;
  ozone: number | null;
  nitrogenDioxide: number | null;
}

export interface WeatherBundle {
  location: CityLocation;
  timezone: string;
  timezoneAbbreviation: string;
  utcOffsetSeconds: number;
  current: CurrentWeather;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  airQuality: AirQualityData | null;
  fetchedAt: number;
}

export interface OpenMeteoForecastResponse {
  latitude: number;
  longitude: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    cloud_cover: number;
    pressure_msl: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability?: Array<number | null>;
    visibility?: Array<number | null>;
    uv_index?: Array<number | null>;
    is_day?: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise: string[];
    sunset: string[];
    uv_index_max?: Array<number | null>;
    precipitation_probability_max?: Array<number | null>;
    precipitation_sum?: Array<number | null>;
  };
}

export interface OpenMeteoAirQualityResponse {
  current?: {
    us_aqi?: number | null;
    pm2_5?: number | null;
    pm10?: number | null;
    ozone?: number | null;
    nitrogen_dioxide?: number | null;
  };
}

export interface OpenMeteoGeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
}

export interface OpenMeteoGeocodingResponse {
  results?: OpenMeteoGeocodingResult[];
}
