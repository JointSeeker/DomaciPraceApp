import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

export function usePersistentState<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(defaultValue);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const stored = await AsyncStorage.getItem(key);
        if (stored != null && isMounted) {
          setValue(JSON.parse(stored));
        }
      } catch (e) {
        console.warn(`Failed to load state for key "${key}"`, e);
      } finally {
        if (isMounted) setIsHydrated(true);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [key]);

  useEffect(() => {
    if (!isHydrated) return;

    (async () => {
      try {
        await AsyncStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        console.warn(`Failed to save state for key "${key}"`, e);
      }
    })();
  }, [key, value, isHydrated]);

  return [value, setValue, isHydrated] as const;
}