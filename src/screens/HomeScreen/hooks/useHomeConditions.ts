import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getTodayConditions } from '../../../api/conditions';
import { useLocationPermission } from '../../../hooks/useLocationPermission';
import type { HomeConditionsData } from '../../../types/home';

type UseHomeConditionsResult = {
  data: HomeConditionsData | null;
  isLoading: boolean;
  error: Error | null;
};

export function useHomeConditions(): UseHomeConditionsResult {
  const [data, setData] = useState<HomeConditionsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { status: locationStatus, location } = useLocationPermission();

  useFocusEffect(
    useCallback(() => {
      let active = true;
      if (locationStatus !== 'granted' || !location) {
        setData(null);
        setIsLoading(false);
        return () => { active = false; };
      }
      setError(null);
      setIsLoading(true);
      getTodayConditions(location)
        .then((conditions) => { if (active) setData(conditions); })
        .catch((reason: unknown) => {
          if (active) setError(reason instanceof Error ? reason : new Error(String(reason)));
        })
        .finally(() => { if (active) setIsLoading(false); });
      return () => { active = false; };
    }, [locationStatus, location]),
  );

  return { data, isLoading, error };
}
