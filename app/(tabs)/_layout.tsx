//
// Tabs layout – hlavní appka.
// Když nejsi přihlášený, přesměruje na login.

import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { colors, spacing, typography } from '../../constants/theme';
import { useAuthContext } from '../../context/AuthContext';

export default function TabsLayout() {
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
          Připravujeme domácí appku…
        </Text>
      </View>
    );
  }

  if (status === 'unauthenticated') {
    // Nejsi přihlášený → rovnou na login
    return <Redirect href="/(auth)/login" />;
  }

  // authenticated → normální tabs
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Týden',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar-outline" color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="today"
        options={{
          title: 'Dnes',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people-outline" color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="kids"
        options={{
          title: 'Děti',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="today-outline" color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="animals"
        options={{
          title: 'Zvířata & dřevo',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="paw-outline" color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{ 
          title: 'Nastavení',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings" color={color} size={size} />
          ),
        }} />


      {/* Další taby můžeš přidat později */}
      {/*
      <Tabs.Screen
        name="tasks"
        options={{ ... }}
      />
      */}
    </Tabs>
  );
}