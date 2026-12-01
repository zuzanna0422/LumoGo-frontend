import type { HomeConditionsData } from '../types/home';
import { apiRequest } from './client';

type ConditionsDto = { date: string; temperature: number; temperatureUnit: 'C' | 'F'; windSpeedKmh: number; humidity: number; aqi: number;
  score: number; scoreCategory: string; latitude: number; longitude: number };

export function mapConditions(dto: ConditionsDto): HomeConditionsData {
  return { score: dto.score, maxScore: 100, temperature: dto.temperature, temperatureUnit: dto.temperatureUnit,
    windSpeedKmh: dto.windSpeedKmh, humidityPercent: dto.humidity, airQualityIndex: dto.aqi };
}
export async function getTodayConditions(coords?: { latitude: number; longitude: number }) {
  const dto = await apiRequest<ConditionsDto>('/api/conditions/today', {
    query: { lat: coords?.latitude, lon: coords?.longitude },
  });
  return mapConditions(dto);
}
