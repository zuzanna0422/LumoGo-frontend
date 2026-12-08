import { apiRequest } from '../api/client';

export type BusyPeriod = {
  end: string;
  start: string;
};

type ExchangeCodeRequest = {
  authorizationCode: string;
};

export const calendarApi = {
  async exchangeCode(body: ExchangeCodeRequest) {
    return apiRequest<{ connected: boolean }>('/api/calendar/oauth/exchange', {
      body,
      method: 'POST',
    });
  },

  async getBusyPeriods(timeMin: Date, timeMax: Date, timeZone: string) {
    const params = new URLSearchParams({
      timeMax: timeMax.toISOString(),
      timeMin: timeMin.toISOString(),
      timeZone,
    });
    const result = await apiRequest<{ busy: BusyPeriod[] }>(`/api/calendar/busy?${params}`);
    return result.busy;
  },

  async getStatus() {
    return apiRequest<{ connected: boolean }>('/api/calendar/status');
  },
};
