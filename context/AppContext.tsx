import React, {
  createContext,
  ReactNode,
  useContext,
  useMemo,
  useState,
} from 'react';
import { MemberId } from '../constants/theme';

interface AppContextValue {
  today: Date;
  currentHouseholdId: string | null;
  setCurrentHouseholdId: (id: string | null) => void;
  currentMemberId: MemberId | null;
  setCurrentMemberId: (id: MemberId | null) => void;
  kidsAtHome: boolean;
  setKidsAtHome: (value: boolean) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [today] = useState(() => new Date());

  // ID aktuálně vybrané domácnosti.
  // - nastaví ho AuthContext po přihlášení a načtení domácností.
  // - pokud je null, obrazovky jako Today/Index zatím jen ukážou info, že není vybraná.
  const [currentHouseholdId, setCurrentHouseholdId] =
    useState<string | null>(null);

  const [currentMemberId, setCurrentMemberId] =
    useState<MemberId | null>(null);

  const [kidsAtHome, setKidsAtHome] = useState<boolean>(true);

  const value = useMemo<AppContextValue>(
    () => ({
      today,
      currentHouseholdId,
      setCurrentHouseholdId,
      currentMemberId,
      setCurrentMemberId,
      kidsAtHome,
      setKidsAtHome,
    }),
    [today, currentHouseholdId, currentMemberId, kidsAtHome],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside <AppProvider>');
  }
  return ctx;
}