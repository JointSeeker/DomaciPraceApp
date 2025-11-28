//
// Auth stack – login / register.
// Když je user přihlášený, přesměruje rovnou do (tabs).

import { Redirect, Stack } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { colors, spacing, typography } from '../../constants/theme';
import { useAuthContext } from '../../context/AuthContext';

export default function AuthLayout() {
  const { status } = useAuthContext();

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
        <Text style={{ color: colors.textMuted, ...typography.body, marginTop: spacing.sm }}>
          Načítám přihlášení…
        </Text>
      </View>
    );
  }

  if (status === 'authenticated') {
    // Jsme přihlášení → auth obrazovky nedávají smysl, presun do tabs.
    return <Redirect href="/(tabs)" />;
  }

  // unauthenticated → normální auth stack
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      {/* TODO: sem klidně později přidáš register */}
    </Stack>
  );
}