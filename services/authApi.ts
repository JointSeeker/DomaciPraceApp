//
// API vrstva pro autentizaci a domácnosti.
// - používá httpClient (Authorization hlavička se řeší globálně)
// - TODO: časem přidat /auth/logout, /auth/refresh, /households CRUD.

import { httpClient, setAuthToken } from './httpClient';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
}

export interface HouseholdDto {
  id: number;
  name: string;
  invite_code: string;
  members_count?: number;
}

export interface LoginResponse {
  user: AuthUser;
  token: string;
}

export interface RegisterResponse {
  user: AuthUser;
  token: string;
}

export interface MeResponse {
  user: AuthUser;
}

export interface MyHouseholdsResponse {
  households: HouseholdDto[];
}

export interface MeMemberDto {
  id: string;
  householdId: string;
  name: string;
  type: 'adult' | 'kid9' | 'kid6';
  emoji: string | null;
  color: string | null;
  isKid: boolean;
  isAdult: boolean;
}

export interface MeMemberResponse {
  member: MeMemberDto | null;
}

export const authApi = {
  /**
   * Registrace + nastavení auth tokenu v klientovi.
   * TODO: případně přidat extra pole (password_confirmation, atd.)
   */
  async register(name: string, email: string, password: string) {
    const res = await httpClient.post<RegisterResponse>('/auth/register', {
      name,
      email,
      password,
    });

    setAuthToken(res.token);
    return res;
  },

  /**
   * Login + nastavení auth tokenu.
   */
  async login(email: string, password: string) {
    const res = await httpClient.post<LoginResponse>('/auth/login', {
      email,
      password,
    });

    setAuthToken(res.token);
    return res;
  },

  /**
   * Načtení "já" – info o aktuálním uživateli.
   */
  async me() {
    return httpClient.get<MeResponse>('/me');
  },

  /**
   * Seznam domácností, ke kterým má user přístup.
   */
  async myHouseholds() {
    return httpClient.get<MyHouseholdsResponse>('/my-households');
  },

  /**
   * Odhlášení – smažeme token na serveru a i na klientovi.
   * TODO: řešit případ, kdy request selže (např. už je token neplatný).
   */
  async logout() {
    try {
      await httpClient.post('/auth/logout');
    } catch (e) {
      console.warn('Logout request failed, ignoring.', e);
    } finally {
      setAuthToken(null);
    }
  },

  /**
   * Vrátí člena domácnosti odpovídajícího aktuálnímu userovi.
   * Pokud householdId není, backend najde první domácnost, kde user je člen.
   */
  async getMyMember(householdId?: string) {
    const query = householdId ? `?household_id=${encodeURIComponent(householdId)}` : '';
    return httpClient.get<MeMemberResponse>(`/me/member${query}`);
  },
};