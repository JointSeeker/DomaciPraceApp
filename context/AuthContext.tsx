//
// Auth + "kdo jsem v domácnosti".
// - drží usera, token, domácnosti
// - navíc member = HouseholdMember, který odpovídá přihlášenému userovi
// - isKid/isAdult usnadní odlišení dětské vs. dospělé UI.

import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  authApi,
  AuthUser,
  HouseholdDto,
  MeMemberDto,
} from '../services/authApi';
import { setAuthToken } from '../services/httpClient';
import { useAppContext } from './AppContext';

type AuthStatus = 'loading' | 'unauthenticated' | 'authenticated';

interface AuthContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  households: HouseholdDto[];
  currentHouseholdId: string | null;

  member: MeMemberDto | null;
  isKid: boolean;
  isAdult: boolean;

  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  selectHousehold: (id: string) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { currentHouseholdId, setCurrentHouseholdId } = useAppContext();

  const [status, setStatus] = useState<AuthStatus>('unauthenticated');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [households, setHouseholds] = useState<HouseholdDto[]>([]);
  const [token, setToken] = useState<string | null>(null);

  const [member, setMember] = useState<MeMemberDto | null>(null);

  // bootstrap – zatím bez persistence: nikdo není přihlášený
  useEffect(() => {
    setStatus('unauthenticated');
  }, []);

  async function handleAuthSuccess(apiRes: { user: AuthUser; token: string }) {
    // token do runtime
    setAuthToken(apiRes.token);
    setToken(apiRes.token);
    setUser(apiRes.user);

    let selectedHouseholdId: string | null = currentHouseholdId;
    let loadedHouseholds: HouseholdDto[] = [];

    // 1) domácnosti
    try {
      const hhRes = await authApi.myHouseholds();
      loadedHouseholds = hhRes.households;
      setHouseholds(loadedHouseholds);

      if (!selectedHouseholdId && loadedHouseholds.length > 0) {
        selectedHouseholdId = String(loadedHouseholds[0].id);
      }
    } catch (e) {
      console.warn('Načítání my-households selhalo, použiju fallback domácnost.', e);
      if (!selectedHouseholdId) {
        selectedHouseholdId = '1'; // TODO: dev fallback, do produkce odstranit
      }
    }

    setCurrentHouseholdId(selectedHouseholdId);

    // 2) kdo jsem jako člen domácnosti
    try {
      const res = await authApi.getMyMember(selectedHouseholdId ?? undefined);
      setMember(res.member ?? null);
    } catch (e) {
      console.warn('Načítání me/member selhalo.', e);
      setMember(null);
    }

    setStatus('authenticated');
  }

  const login = async (email: string, password: string) => {
    setStatus('loading');
    try {
      const res = await authApi.login(email, password);
      await handleAuthSuccess(res);
    } catch (e) {
      console.error('Login failed', e);
      setStatus('unauthenticated');
      throw e;
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setStatus('loading');
    try {
      const res = await authApi.register(name, email, password);
      await handleAuthSuccess(res);
    } catch (e) {
      console.error('Register failed', e);
      setStatus('unauthenticated');
      throw e;
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (e) {
      console.warn('Logout error (ignored)', e);
    }

    setAuthToken(null);
    setToken(null);
    setUser(null);
    setHouseholds([]);
    setCurrentHouseholdId(null);
    setMember(null);
    setStatus('unauthenticated');
  };

  const selectHousehold = (id: string) => {
    setCurrentHouseholdId(id);
    // TODO: až bude přepínání domácností, tady bych znovu zavolal getMyMember(id),
    // aby se member přepočítal na tu konkrétní domácnost.
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      households,
      currentHouseholdId,
      member,
      isKid: member?.isKid ?? false,
      isAdult: member?.isAdult ?? true, // default bereme jako dospělé UI
      login,
      register,
      logout,
      selectHousehold,
    }),
    [status, user, households, currentHouseholdId, member],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext must be used inside <AuthProvider>');
  }
  return ctx;
}