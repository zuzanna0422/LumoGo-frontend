import { apiRequest } from '../api/client';
import type { WeatherCondition } from '../types/weather';

export type ForecastHour = {
  time: string;
  temperature: number;
  precipitationPercent: number;
  condition: WeatherCondition;
};

export type ForecastDay = {
  date: string;
  temperature: number;
  feelsLike: number;
  high: number;
  low: number;
  temperatureUnit: 'C' | 'F';
  condition: WeatherCondition;
  description: string;
  windSpeedKmh: number;
  humidityPercent: number;
  airQualityIndex: number;
  uvIndex: number;
  hourly: ForecastHour[];
};

export const weatherApi = {
  weekly(coords: { latitude: number; longitude: number }) {
    return apiRequest<{ forecast: {
      date: string; minTemperatureC: number; maxTemperatureC: number; minTemperatureF: number; maxTemperatureF: number;
    }[] }>('/api/weather/forecast/weekly', {
      query: { lat: coords.latitude, lon: coords.longitude },
    });
  },
  forecast(coords: { latitude: number; longitude: number }): Promise<ForecastDay[]> {
    return apiRequest('/api/weather/forecast', {
      query: { lat: coords.latitude, lon: coords.longitude },
    });
  },
};
