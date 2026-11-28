import * as Location from 'expo-location';
import { locationNamesInEnglish } from './englishLocation';

export type ApproxLocation = { latitude: number; longitude: number; city: string; region: string };
export const DEFAULT_LOCATION: ApproxLocation = {
  latitude: 52.2297, longitude: 21.0122, city: 'Warsaw', region: 'Masovia',
};
let cached: Promise<ApproxLocation> | null = null;

async function resolveLocation(): Promise<ApproxLocation> {
  try {
    const permission = await Location.getForegroundPermissionsAsync();
    if (permission.status !== 'granted') return DEFAULT_LOCATION;
    const position = (await Location.getLastKnownPositionAsync({ maxAge: 30 * 60 * 1000 }))
      ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }));
    const { latitude, longitude } = position.coords;
    let city = '';
    let region = '';
    try {
      const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
      const englishLocation = locationNamesInEnglish(place?.city ?? place?.subregion, place?.region);
      city = englishLocation.city;
      region = englishLocation.region;
    } catch { /* Names are optional. */ }
    return { latitude: Math.round(latitude * 100) / 100, longitude: Math.round(longitude * 100) / 100, city, region };
  } catch { return DEFAULT_LOCATION; }
}

export async function getApproxLocation() {
  if (cached) return cached;
  const pending = resolveLocation();
  cached = pending;
  const result = await pending;
  if (result === DEFAULT_LOCATION) cached = null;
  return result;
}
