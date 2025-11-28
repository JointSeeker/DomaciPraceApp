//
// API pro práci s domácností (detail, členové, později i editace).
// TODO do budoucna:
// - přidat update názvu domácnosti (PATCH /households/{id})
// - přidat vytvoření člena (POST /households/{id}/members)
// - přidat invite tokeny (POST /households/{id}/invite)

import { httpClient } from './httpClient';

export interface HouseholdMemberDto {
  id: string;
  name: string;
  type: 'adult' | 'kid9' | 'kid6';
  emoji: string | null;
  color: string | null;
  userId: string | null;
}

export interface HouseholdDetailDto {
  id: string;
  name: string;
  inviteCode: string;
  members: HouseholdMemberDto[];
}

export const householdApi = {
  async getHouseholdDetail(householdId: string) {
    return httpClient.get<HouseholdDetailDto>(`/households/${householdId}`);
  },

/**
   * Přejmenování domácnosti.
   */
  async renameHousehold(householdId: string, name: string) {
    return httpClient.patch<HouseholdDetailDto>(`/households/${householdId}`, {
      name,
    });
  },

  /**
   * Přidání nového člena domácnosti.
   */
  async addMember(householdId: string, payload: {
    name: string;
    type: 'adult' | 'kid9' | 'kid6';
    emoji?: string | null;
    color?: string | null;
  }) {
    return httpClient.post<HouseholdMemberDto>(`/households/${householdId}/members`, payload);
  },

  /**
   * Regenerace invite kódu.
   */
  async regenerateInviteCode(householdId: string) {
    return httpClient.post<{ inviteCode: string }>(`/households/${householdId}/invite`);
  },
};