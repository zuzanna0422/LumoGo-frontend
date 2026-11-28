import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import * as Location from 'expo-location';
import { locationNamesInEnglish } from '../location/englishLocation';

export type PermissionStatus = 'undetermined' | 'granted' | 'denied';

export type UserLocation = {
  latitude: number;
  longitude: number;
  city: string;
  region: string;
};

type LocationContextValue = {
  status: PermissionStatus;
  location: UserLocation | null;
  isLoading: boolean;
  error: Error | null;
  request: () => Promise<boolean>;
  refresh: () => Promise<UserLocation | null>;
  openSettings: () => void;
};

const LocationContext = createContext<LocationContextValue | null>(null);

function permissionStatus(status: Location.PermissionStatus): PermissionStatus {
  return status === Location.PermissionStatus.GRANTED
    ? 'granted'
    : status === Location.PermissionStatus.UNDETERMINED
      ? 'undetermined'
      : 'denied';
}

export function LocationProvider({ children }: React.PropsWithChildren) {
  const [status, setStatus] = useState<PermissionStatus>('undetermined');
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++requestId.current;
    setIsLoading(true);
    setError(null);

    try {
      const lastKnown = await Location.getLastKnownPositionAsync({ maxAge: 30 * 60 * 1000 });
      const position = lastKnown
        ?? await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
      const { latitude, longitude } = position.coords;
      let city = '';
      let region = '';

      try {
        const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
        const englishLocation = locationNamesInEnglish(place?.city ?? place?.subregion, place?.region);
        city = englishLocation.city;
        region = englishLocation.region;
      } catch {
        // Coordinates are still valid when the platform geocoder is temporarily unavailable.
      }

      const resolved = { latitude, longitude, city, region };
      if (requestId.current === id) setLocation(resolved);
      return resolved;
    } catch (reason) {
      const nextError = reason instanceof Error ? reason : new Error(String(reason));
      if (requestId.current === id) setError(nextError);
      return null;
    } finally {
      if (requestId.current === id) setIsLoading(false);
    }
  }, []);

  const check = useCallback(async () => {
    try {
      const response = await Location.getForegroundPermissionsAsync();
      const nextStatus = permissionStatus(response.status);
      setStatus(nextStatus);

      if (nextStatus === 'granted') {
        await refresh();
      } else {
        requestId.current += 1;
        setLocation(null);
        setError(null);
        setIsLoading(false);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason : new Error(String(reason)));
      setIsLoading(false);
    }
  }, [refresh]);

  useEffect(() => {
    void check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void check();
    });
    return () => subscription.remove();
  }, [check]);

  const request = useCallback(async () => {
    const response = await Location.requestForegroundPermissionsAsync();
    const nextStatus = permissionStatus(response.status);
    setStatus(nextStatus);

    if (nextStatus !== 'granted') {
      requestId.current += 1;
      setLocation(null);
      setError(null);
      setIsLoading(false);
      return false;
    }

    return Boolean(await refresh());
  }, [refresh]);

  const openSettings = useCallback(() => {
    if (Platform.OS === 'ios') void Linking.openURL('app-settings:');
    else void Linking.openSettings();
  }, []);

  return (
    <LocationContext.Provider value={{ status, location, isLoading, error, request, refresh, openSettings }}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const value = useContext(LocationContext);
  if (!value) throw new Error('useLocation must be used within LocationProvider');
  return value;
}
