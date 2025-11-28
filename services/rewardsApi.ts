import { httpClient } from './httpClient';

export interface HouseholdRewardDto {
  id: string;
  level: number;
  rewardText: string;
}

export interface RewardsResponse {
  rewards: HouseholdRewardDto[];
}

export const rewardsApi = {
  async getRewards(householdId: string) {
    return httpClient.get<RewardsResponse>(`/households/${householdId}/rewards`);
  },

  async saveReward(householdId: string, level: number, rewardText: string) {
    return httpClient.post<HouseholdRewardDto>(
      `/households/${householdId}/rewards`,
      {
        level,
        rewardText,
      }
    );
  },
};