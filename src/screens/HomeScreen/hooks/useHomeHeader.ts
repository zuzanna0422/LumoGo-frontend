import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../../contexts/AuthContext';
import { useLocationPermission } from '../../../hooks/useLocationPermission';
import { homeHeaderMock } from '../../../mocks/home';
import type { HomeHeaderData } from '../../../types/home';
import { activitiesApi } from '../../../services/activitiesApi';

const unavailableLocation = { city: 'Location unavailable', region: '' };

type UseHomeHeaderResult = {
  data: HomeHeaderData;
  isLoading: boolean;
  error: Error | null;
};

export function useHomeHeader(refreshKey = 0): UseHomeHeaderResult {
  const { user } = useAuth();
  const { location, isLoading, error } = useLocationPermission();
  const [currentStreakDays, setCurrentStreakDays] = useState(0);

  useFocusEffect(useCallback(() => {
    let active = true;
    activitiesApi.getStreak()
      .then((result) => { if (active) setCurrentStreakDays(result.currentStreakDays); })
      .catch(() => { if (active) setCurrentStreakDays(0); });
    return () => { active = false; };
  }, [refreshKey]));

  return {
    data: {
      ...homeHeaderMock,
      currentStreakDays,
      user: {
        ...homeHeaderMock.user,
        firstName: user?.firstName ?? homeHeaderMock.user.firstName,
      },
      location: location?.city
        ? { city: location.city, region: location.region }
        : unavailableLocation,
    },
    isLoading,
    error,
  };
}
