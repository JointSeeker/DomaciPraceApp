import type {
    TodayOverviewResponse,
    ToggleTaskCompletionRequest,
    ToggleTaskCompletionResponse,
} from './apiTypes';
import { httpClient } from './httpClient';

export interface ChoreApi {
  /**
   * Vrátí dnešní přehled úkolů pro jednu domácnost.
   * Použijeme na:
   *  - Today screen
   *  - Home/Index screen
   */
  getTodayOverview(params: {
    householdId: string;
    date: string; // "YYYY-MM-DD"
  }): Promise<TodayOverviewResponse>;

  /**
   * Přepne stav splnění úkolu.
   */
  toggleTaskCompletion(
    payload: ToggleTaskCompletionRequest,
  ): Promise<ToggleTaskCompletionResponse>;
}

/**
 * REST implementace – volá skutečný backend.
 * Zatím je to jen "kostra", endpointy napojíš v Laravelu.
 */
export const restChoreApi: ChoreApi = {
  async getTodayOverview({ householdId, date }) {
    // GET /households/{id}/today?date=YYYY-MM-DD
    return httpClient.get<TodayOverviewResponse>(
      `/households/${encodeURIComponent(
        householdId,
      )}/today?date=${encodeURIComponent(date)}`,
    );
  },

  async toggleTaskCompletion(payload) {
    // POST /task-completions/toggle
    return httpClient.post<ToggleTaskCompletionResponse>(
      '/task-completions/toggle',
      payload,
    );
  },
};