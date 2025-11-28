//TODO: když potom přidáš onboarding, můžeš v AuthGate řešit i stav “první přihlášení → vyplň domácnost”.
// Root layout – jen obalí appku providery a nechá navigaci na expo-routeru.
// ŽÁDNÉ router.replace ani redirect tady, jen <Slot />.

import { Slot } from 'expo-router';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppProvider } from '../context/AppContext';
import { AuthProvider } from '../context/AuthContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AuthProvider>
          <Slot />
        </AuthProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}
/* Komponenta, která podle auth stavu přesměruje na správný "stack"
function AuthGate({ children }: { children: React.ReactNode }) {
  const { status } = useAuthContext();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const inAuthGroup = segments[0] === '(auth)';

    if (status === 'loading') {
      // nic, čekáme (ukážeme níže loader)
      return;
    }

    if (status === 'unauthenticated' && !inAuthGroup) {
      // Nejsme přihlášení → vždy na login
      router.replace('/(auth)/login');
    }

    if (status === 'authenticated' && inAuthGroup) {
      // Jsme přihlášení, ale jsme na auth route → pošleme do tabs
      router.replace('/(tabs)');
    }
  }, [status, segments, router]);

  if (status === 'loading') {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          alignItems: 'center',
          justifyContent: 'center',
          padding: spacing.lg,
        }}
      >
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={{ color: colors.textMuted, ...typography.body, marginTop: spacing.md }}>
          Načítám tvoje přihlášení…
        </Text>
      </View>
    );
  } 

  return <>{children}</>; 
}*/