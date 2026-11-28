import { Platform } from 'react-native';

const fallbackUrl = Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? fallbackUrl).replace(/\/+$/, '');
export const REQUEST_TIMEOUT_MS = 10_000;
export const CALENDAR_ENABLED = process.env.EXPO_PUBLIC_CALENDAR_ENABLED === 'true';
