export interface City {
  id: string;
  name: string;
  state?: string;
  country: string;
  country_code: string;
  timezone: string;
  timezone_code?: string;
  latitude: number;
  longitude: number;
  placeType?: 'city' | 'district';
  alsoDistrict?: boolean;
}

export interface TimezoneDefinition {
  id: string;
  code: string;
  label: string;
  offset: string;
  iana: string;
  regionLabel: string;
  aliases: string[];
  defaultCityId: string;
}

export interface CityCurrentSummary {
  cityId: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  isDay: number;
}

export interface CurrentWeather {
  time: string;
  temperature: number;
  apparent_temperature: number;
  relative_humidity: number;
  dew_point: number;
  precipitation: number;
  rain: number;
  showers: number;
  snowfall: number;
  wind_speed: number;
  wind_direction: number;
  pressure: number;
  cloud_cover: number;
  weather_code: number;
  is_day: number;
}

export interface HourlyForecast {
  time: string[];
  temperature: number[];
  apparent_temperature: number[];
  precipitation_probability: number[];
  precipitation: number[];
  relative_humidity: number[];
  wind_speed: number[];
  weather_code: number[];
}

export interface DailyForecast {
  time: string[];
  weather_code: number[];
  temperature_max: number[];
  temperature_min: number[];
  precipitation_sum: number[];
  precipitation_probability_max: number[];
  sunrise: string[];
  sunset: string[];
  wind_speed_max: number[];
}

export interface WeatherData {
  city: City;
  current: CurrentWeather;
  hourly: HourlyForecast;
  daily: DailyForecast;
  fetched_at: string;
}

export interface ReportPoint {
  label: string;
  temperature: number;
  precipitation: number;
  humidity?: number;
}

export interface ReportData {
  city: City;
  period: 'hourly' | 'daily' | 'weekly' | 'annual';
  points: ReportPoint[];
  summary: {
    high: number;
    low: number;
    precipitation_total: number;
    average_temperature: number;
  };
}
