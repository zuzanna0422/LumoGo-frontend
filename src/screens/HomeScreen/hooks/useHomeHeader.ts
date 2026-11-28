import { useAuth } from '../../../contexts/AuthContext';
import { useLocationPermission } from '../../../hooks/useLocationPermission';
import { homeHeaderMock } from '../../../mocks/home';
import type { HomeHeaderData } from '../../../types/home';

const unavailableLocation = { city: 'Location unavailable', region: '' };

type UseHomeHeaderResult = {
  data: HomeHeaderData;
  isLoading: boolean;
  error: Error | null;
};

export function useHomeHeader(): UseHomeHeaderResult {
  const { user } = useAuth();
  const { location, isLoading, error } = useLocationPermission();

  return {
    data: {
      ...homeHeaderMock,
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
