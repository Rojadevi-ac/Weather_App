import { ALL_DIRECTORY_PLACES, resolveTimezoneCode } from './data/timezonesAndStates';
import type { City, CityCurrentSummary, ReportData, ReportPoint, WeatherData } from './types';

const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.trim();
const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const API_BASE = configuredApiBase || (isLocalHost ? 'http://localhost:8000' : '');
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive';
const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';

async function request<T>(path: string): Promise<T> {
  if (!API_BASE) {
    throw new Error('Backend API is not configured.');
  }
  const response = await fetch(`${API_BASE}${path}`);
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

export const getCities = async (): Promise<City[]> => {
  try {
    const backendCities = await request<City[]>('/api/cities');
    const seen = new Set(ALL_DIRECTORY_PLACES.map((c) => c.id));
    return [...ALL_DIRECTORY_PLACES, ...backendCities.filter((c) => !seen.has(c.id))];
  } catch {
    return ALL_DIRECTORY_PLACES;
  }
};

export const searchCities = async (query: string): Promise<City[]> => {
  try {
    const results = await request<City[]>(`/api/cities/search?q=${encodeURIComponent(query)}`);
    if (results.length > 0) return results;
  } catch {
    // Fallback to direct Open-Meteo geocoding
  }

  const url = `${GEOCODE_URL}?name=${encodeURIComponent(query)}&count=15&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = (await res.json()) as {
    results?: Array<{
      id: number;
      name: string;
      admin1?: string;
      country?: string;
      country_code?: string;
      timezone?: string;
      latitude: number;
      longitude: number;
    }>;
  };
  return (data.results ?? [])
    .filter((item) => Boolean(item.timezone))
    .map((item) => ({
      id: `place-${item.id}`,
      name: item.name,
      state: item.admin1 ?? '',
      country: item.country ?? '',
      country_code: item.country_code ?? 'XX',
      timezone: item.timezone!,
      timezone_code: resolveTimezoneCode(item.timezone!),
      latitude: item.latitude,
      longitude: item.longitude,
    }));
};

async function fetchOpenMeteoForecast(city: City): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    timezone: city.timezone,
    forecast_days: '7',
    past_days: '1',
    current: [
      'temperature_2m', 'relative_humidity_2m', 'apparent_temperature',
      'precipitation', 'rain', 'showers', 'snowfall', 'weather_code',
      'cloud_cover', 'pressure_msl', 'wind_speed_10m',
      'wind_direction_10m', 'dew_point_2m', 'is_day',
    ].join(','),
    hourly: [
      'temperature_2m', 'apparent_temperature', 'precipitation_probability',
      'precipitation', 'relative_humidity_2m', 'wind_speed_10m', 'weather_code',
    ].join(','),
    daily: [
      'weather_code', 'temperature_2m_max', 'temperature_2m_min',
      'precipitation_sum', 'precipitation_probability_max', 'sunrise',
      'sunset', 'wind_speed_10m_max',
    ].join(','),
  });

  const res = await fetch(`${FORECAST_URL}?${params.toString()}`);
  if (!res.ok) throw new Error(`Weather provider returned HTTP ${res.status}.`);
  const data = await res.json();

  return {
    city,
    current: {
      time: data.current.time,
      temperature: data.current.temperature_2m,
      apparent_temperature: data.current.apparent_temperature,
      relative_humidity: data.current.relative_humidity_2m,
      dew_point: data.current.dew_point_2m,
      precipitation: data.current.precipitation,
      rain: data.current.rain,
      showers: data.current.showers,
      snowfall: data.current.snowfall,
      wind_speed: data.current.wind_speed_10m,
      wind_direction: data.current.wind_direction_10m,
      pressure: data.current.pressure_msl,
      cloud_cover: data.current.cloud_cover,
      weather_code: data.current.weather_code,
      is_day: data.current.is_day,
    },
    hourly: {
      time: data.hourly.time,
      temperature: data.hourly.temperature_2m,
      apparent_temperature: data.hourly.apparent_temperature,
      precipitation_probability: data.hourly.precipitation_probability,
      precipitation: data.hourly.precipitation,
      relative_humidity: data.hourly.relative_humidity_2m,
      wind_speed: data.hourly.wind_speed_10m,
      weather_code: data.hourly.weather_code,
    },
    daily: {
      time: data.daily.time,
      weather_code: data.daily.weather_code,
      temperature_max: data.daily.temperature_2m_max,
      temperature_min: data.daily.temperature_2m_min,
      precipitation_sum: data.daily.precipitation_sum,
      precipitation_probability_max: data.daily.precipitation_probability_max,
      sunrise: data.daily.sunrise,
      sunset: data.daily.sunset,
      wind_speed_max: data.daily.wind_speed_10m_max,
    },
    fetched_at: new Date().toISOString(),
  };
}

export const getWeather = async (cityId: string, cityHint?: City): Promise<WeatherData> => {
  try {
    return await request<WeatherData>(`/api/weather/${encodeURIComponent(cityId)}`);
  } catch {
    const resolved = cityHint ?? ALL_DIRECTORY_PLACES.find((c) => c.id === cityId);
    if (!resolved) {
      throw new Error('City weather could not be loaded.');
    }
    return fetchOpenMeteoForecast(resolved);
  }
};

export const getBatchCityWeather = async (cities: City[]): Promise<Record<string, CityCurrentSummary>> => {
  if (cities.length === 0) return {};
  const chunkSize = 40;
  const chunks: City[][] = [];
  for (let i = 0; i < cities.length; i += chunkSize) {
    chunks.push(cities.slice(i, i + chunkSize));
  }

  const results: Record<string, CityCurrentSummary> = {};
  for (const chunk of chunks) {
    const params = new URLSearchParams({
      latitude: chunk.map((c) => c.latitude).join(','),
      longitude: chunk.map((c) => c.longitude).join(','),
      current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
      timezone: chunk[0].timezone,
    });
    const res = await fetch(`${FORECAST_URL}?${params.toString()}`);
    if (!res.ok) continue;
    const payload = await res.json();
    const list = Array.isArray(payload) ? payload : [payload];
    list.forEach((item, index) => {
      const target = chunk[index];
      if (!target || !item?.current) return;
      results[target.id] = {
        cityId: target.id,
        temperature: item.current.temperature_2m,
        apparentTemperature: item.current.apparent_temperature,
        humidity: item.current.relative_humidity_2m,
        windSpeed: item.current.wind_speed_10m,
        weatherCode: item.current.weather_code,
        isDay: item.current.is_day,
      };
    });
  }
  return results;
};

export const getReport = async (cityId: string, period: ReportData['period'], cityHint?: City): Promise<ReportData> => {
  try {
    return await request<ReportData>(`/api/reports/${encodeURIComponent(cityId)}?period=${period}`);
  } catch {
    const city = cityHint ?? ALL_DIRECTORY_PLACES.find((c) => c.id === cityId);
    if (!city) throw new Error('City report could not be loaded.');

    if (period === 'annual') {
      const now = new Date();
      const end = new Date(now.getFullYear(), now.getMonth(), 0);
      const start = new Date(end.getFullYear(), end.getMonth() - 11, 1);
      const params = new URLSearchParams({
        latitude: String(city.latitude),
        longitude: String(city.longitude),
        timezone: city.timezone,
        start_date: start.toISOString().slice(0, 10),
        end_date: end.toISOString().slice(0, 10),
        daily: 'temperature_2m_mean,precipitation_sum',
      });
      const res = await fetch(`${ARCHIVE_URL}?${params.toString()}`);
      if (!res.ok) throw new Error('Annual report unavailable.');
      const data = await res.json();
      const monthly = new Map<string, { temp: number; rain: number; count: number }>();
      (data.daily.time as string[]).forEach((day, idx) => {
        const temp = data.daily.temperature_2m_mean[idx] as number | null;
        const rain = (data.daily.precipitation_sum[idx] as number | null) ?? 0;
        if (temp === null) return;
        const key = day.slice(0, 7);
        const cur = monthly.get(key) ?? { temp: 0, rain: 0, count: 0 };
        cur.temp += temp;
        cur.rain += rain;
        cur.count += 1;
        monthly.set(key, cur);
      });
      const points: ReportPoint[] = Array.from(monthly.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, v]) => ({
          label: new Date(`${month}-01T12:00:00`).toLocaleString('en', { month: 'short' }),
          temperature: Number((v.temp / v.count).toFixed(1)),
          precipitation: Number(v.rain.toFixed(1)),
        }));
      const temps = points.map((p) => p.temperature);
      return {
        city,
        period,
        points,
        summary: {
          high: Math.max(...temps),
          low: Math.min(...temps),
          precipitation_total: Number(points.reduce((s, p) => s + p.precipitation, 0).toFixed(1)),
          average_temperature: Number((temps.reduce((s, t) => s + t, 0) / temps.length).toFixed(1)),
        },
      };
    }

    const weather = await fetchOpenMeteoForecast(city);
    let points: ReportPoint[] = [];
    if (period === 'hourly' || period === 'daily') {
      const indices =
        period === 'hourly'
          ? weather.hourly.time.map((_, idx) => idx).slice(24, 48)
          : weather.hourly.time.map((_, idx) => idx).slice(24, 48);
      points = indices.map((idx) => ({
        label: weather.hourly.time[idx].slice(11, 16),
        temperature: Number(weather.hourly.temperature[idx].toFixed(1)),
        precipitation: Number((weather.hourly.precipitation[idx] ?? 0).toFixed(1)),
        humidity: weather.hourly.relative_humidity[idx],
      }));
    } else {
      points = weather.daily.time.slice(0, 7).map((day, idx) => ({
        label: new Date(`${day}T12:00:00`).toLocaleString('en', { weekday: 'short' }),
        temperature: Number(((weather.daily.temperature_max[idx] + weather.daily.temperature_min[idx]) / 2).toFixed(1)),
        precipitation: Number((weather.daily.precipitation_sum[idx] ?? 0).toFixed(1)),
      }));
    }
    const temps = points.map((p) => p.temperature);
    return {
      city,
      period,
      points,
      summary: {
        high: Math.max(...temps),
        low: Math.min(...temps),
        precipitation_total: Number(points.reduce((s, p) => s + p.precipitation, 0).toFixed(1)),
        average_temperature: Number((temps.reduce((s, t) => s + t, 0) / temps.length).toFixed(1)),
      },
    };
  }
};
