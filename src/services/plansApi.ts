import { apiRequest } from '../api/client';

export type SavedPlan = { id: number; userId: number; activityEmoji: string; activityLabel: string; dateLabel: string;
  startTime: string; endTime: string; plannedDate: string | null; createdAt: string;
  completed: boolean | null; respondedAt: string | null };
type SavePlanRequest = { activityEmoji: string; activityLabel: string; dateLabel: string;
  startTime: string; endTime: string; plannedDate: string };
export const plansApi = {
  savePlan(request: SavePlanRequest): Promise<SavedPlan> {
    return apiRequest<SavedPlan>('/api/plans', { method: 'POST', body: request });
  },
  getPlans(): Promise<SavedPlan[]> { return apiRequest<SavedPlan[]>('/api/plans'); },
  getHomePlan(): Promise<SavedPlan | null> { return apiRequest<SavedPlan | null>('/api/plans/home'); },
  completePlan(planId: number, completed: boolean): Promise<SavedPlan> {
    return apiRequest<SavedPlan>(`/api/plans/${planId}/completion`, { method: 'POST', body: { completed } });
  },
  async deletePlan(planId: number): Promise<void> { await apiRequest<null>(`/api/plans/${planId}`, { method: 'DELETE' }); },
};
