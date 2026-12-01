import { apiRequest } from '../api/client';

export type ActivityLogResult = {
  id: number;
  activityType: string;
  activityLabel: string;
  durationMinutes: number;
  activityDate: string;
  source: 'MANUAL' | 'PLAN';
  currentStreakDays: number;
  countedToday: boolean;
};

export const activitiesApi = {
  log(request: {
    activityType: string;
    activityLabel: string;
    durationMinutes: number;
    activityDate: string;
  }): Promise<ActivityLogResult> {
    return apiRequest<ActivityLogResult>('/api/activities', { method: 'POST', body: request });
  },
  getStreak(): Promise<{ currentStreakDays: number; lastActiveDate: string | null }> {
    return apiRequest('/api/activities/streak');
  },
};
