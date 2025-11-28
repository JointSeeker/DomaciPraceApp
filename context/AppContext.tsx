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

  // domácnost – zatím klidně jen jedna, ale připravené na budoucí backend
  currentHouseholdId: string | null;
  setCurrentHouseholdId: (id: string | null) => void;

  // kdo je v appce “aktivní” (pro pozdější personalizaci)
  currentMemberId: MemberId | null;
  setCurrentMemberId: (id: MemberId | null) => void;

  // jestli jsou děti tenhle týden u nás
  kidsAtHome: boolean;
  setKidsAtHome: (value: boolean) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [today] = useState(() => new Date());

  const [currentHouseholdId, setCurrentHouseholdId] = useState<string | null>(
    null,
  );

  // výchozí člen – klidně nastavíš na sebe nebo na “vlasta” podle reality
  const [currentMemberId, setCurrentMemberId] = useState<MemberId | null>(null);

  // výchozí chování stejné jako doteď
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