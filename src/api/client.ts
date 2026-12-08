import { t, type TranslationKey } from '../i18n';
import { API_URL, REQUEST_TIMEOUT_MS } from './config';

export class ApiError extends Error {
  constructor(message: string, readonly status: number | null, readonly code: string | null = null) {
    super(message);
    this.name = 'ApiError';
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  auth?: boolean;
};

let authToken: string | null = null;
let onUnauthorized: ((expiredToken: string) => Promise<boolean>) | null = null;

export function setAuthToken(token: string | null) { authToken = token; }
export function setUnauthorizedHandler(handler: ((expiredToken: string) => Promise<boolean>) | null) { onUnauthorized = handler; }

function buildUrl(path: string, query?: RequestOptions['query']) {
  const params = Object.entries(query ?? {})
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');
  return `${API_URL}${path}${params ? `?${params}` : ''}`;
}

export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, query, auth = true }: RequestOptions = {},
  retry = true,
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const sentToken = auth ? authToken : null;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (sentToken) headers.Authorization = `Bearer ${sentToken}`;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError('Network request failed', null);
  } finally {
    clearTimeout(timeout);
  }

  const payload: unknown = await response.json().catch(() => null);
  const record = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : null;
  const serverMessage = typeof record?.message === 'string' ? record.message : null;
  const code = typeof record?.code === 'string' ? record.code : null;
  if (response.status === 401 && sentToken && retry && await onUnauthorized?.(sentToken)) {
    return apiRequest<T>(path, { method, body, query, auth }, false);
  }
  if (!response.ok || record?.status === 'error') {
    throw new ApiError(serverMessage ?? `HTTP ${response.status}`, response.status, code);
  }
  return payload as T;
}

const knownErrorCodes = [
  'EMAIL_TAKEN',
  'INVALID_CREDENTIALS',
  'VALIDATION_ERROR',
  'USER_NOT_FOUND',
  'CURRENT_PASSWORD_INCORRECT',
  'GOOGLE_AUTH_FAILED',
] as const;

export function errorMessage(error: unknown) {
  if (!(error instanceof ApiError) || error.status === null) return t('errors.network');
  const code = knownErrorCodes.find((known) => known === error.code);
  return code ? t(`errors.${code}` as TranslationKey) : t('errors.generic');
}
