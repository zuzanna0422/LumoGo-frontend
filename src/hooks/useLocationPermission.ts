import { useLocation } from '../contexts/LocationContext';

export function useLocationPermission() {
  return useLocation();
}
