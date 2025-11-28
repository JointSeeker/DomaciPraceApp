//
// API pro gamifikaci – body dětí.
// TODO nápady do budoucna:
// - endpoint na historii bodů konkrétního dítěte
// - přehled bodů za období (týden/měsíc)

import { httpClient } from './httpClient';

export interface KidPointsEntryDto {
  memberId: string;
  name: string;
  type: 'kid9' | 'kid6';
  emoji: string | null;
  color: string | null;
  totalPoints: number;
}

export interface KidsPointsOverviewDto {
  householdId: string;
  kids: KidPointsEntryDto[];
}

export interface AdjustKidPointsResponse {
  memberId: string;
  totalPoints: number;
}

export interface KidPointEventDto {
  id: string;
  delta: number;
  beforeTotal: number;
  afterTotal: number;
  changedBy: string | null;
  createdAt: string; // ISO string
}

export interface KidPointsHistoryResponse {
  memberId: string;
  events: KidPointEventDto[];
}

export const kidsPointsApi = {
  async getForHousehold(householdId: string) {
    return httpClient.get<KidsPointsOverviewDto>(
      `/households/${householdId}/kids-points`,
    );
  },

  async adjust(memberId: string, delta: number) {
    return httpClient.post<AdjustKidPointsResponse>('/kids-points/adjust', {
      memberId: Number(memberId),
      delta,
    });
  },

  async getHistory(memberId: string, limit: number = 5) {
    const params = `?memberId=${encodeURIComponent(
      memberId,
    )}&limit=${encodeURIComponent(String(limit))}`;
    return httpClient.get<KidPointsHistoryResponse>(
      `/kids-points/history${params}`,
    );
  },
};