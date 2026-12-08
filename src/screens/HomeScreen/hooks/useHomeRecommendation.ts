import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { apiRequest } from '../../../api/client';
import { useLocationPermission } from '../../../hooks/useLocationPermission';
import { usePreferences } from '../../../contexts/PreferencesContext';
import type { HomeRecommendationData } from '../../../types/home';

type UseHomeRecommendationResult = {
  data: HomeRecommendationData | null;
  isLoading: boolean;
  error: Error | null;
};

export function useHomeRecommendation(): UseHomeRecommendationResult {
  const { location, status } = useLocationPermission();
  const { defaultDuration } = usePreferences();
  const [data, setData] = useState<HomeRecommendationData | null>(null);
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  useFocusEffect(useCallback(() => {
    setData(null);
    setError(null);
    if (status !== 'granted' || !location) { setLoading(false); return; }
    let active = true;
    setLoading(true);
    const now = new Date();
    const date = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0')].join('-');
    apiRequest<{ recommendation: string }>('/api/recommendations/lumo', {
      query: { lat: location.latitude, lon: location.longitude, date, durationMinutes: defaultDuration },
    }).then(({ recommendation }) => {
      if (active) setData({ assistantName: 'Lumo', messageParts: [{ text: recommendation }] });
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason : new Error(String(reason)));
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [defaultDuration, location, status]));
  return { data, isLoading, error };
}
