import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import {
  colors,
  radius,
  spacing,
  typography,
} from '../../constants/theme';
import { useAppContext } from '../../context/AppContext';
import type { MemberDayOverview } from '../../services/choreService';
import { getTodayOverviewForHousehold } from '../../services/choreService';

function formatDateRangeForWeek(date: Date) {
  const day = date.getDay(); // 0 = neděle, 1 = pondělí...
  const diffToMonday = (day + 6) % 7; // kolik dní zpět je pondělí

  const monday = new Date(date);
  monday.setDate(date.getDate() - diffToMonday);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const fmt = (d: Date) =>
    `${d.getDate().toString().padStart(2, '0')}.${(d.getMonth() + 1)
      .toString()
      .padStart(2, '0')}.`;

  return `${fmt(monday)} – ${fmt(sunday)}`;
}

export default function HomeScreen() {
  const router = useRouter();

const { today, kidsAtHome, setKidsAtHome } = useAppContext();

  const overview: MemberDayOverview[] = useMemo(
    () => getTodayOverviewForHousehold(today),
    [today],
  );

  const weeklyAssignments = useMemo(
    () =>
      overview.filter(({ member }) => {
        if (kidsAtHome) return true;

        // když nejsou děti doma → schovat Viktora a Ariu
        if (member.id === 'viktor' || member.id === 'aria') return false;
        return true;
      }),
    [overview, kidsAtHome],
  );

  const weekRangeLabel = formatDateRangeForWeek(today);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Domácí práce – tento týden</Text>
        <Text style={styles.subtitle}>{weekRangeLabel}</Text>

        <View style={styles.row}>
          <Text style={styles.label}>Děti jsou tento týden u nás</Text>
          <Switch
            value={kidsAtHome}
            onValueChange={setKidsAtHome}
            thumbColor={kidsAtHome ? colors.accent : '#fff'}
            trackColor={{ false: '#4B5563', true: colors.accentSoft }}
          />
        </View>
      </View>

      {/* Týdenní role */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
        {weeklyAssignments.map(({ member, role }) => {
          const isKid = member.type === 'kid9' || member.type === 'kid6';

          return (
            <Pressable
              key={member.id}
              style={({ pressed }) => [
                styles.card,
                pressed && { opacity: 0.8, transform: [{ scale: 0.99 }] },
              ]}
              onPress={() => {
                router.push({
                  pathname: '/member/[memberId]',
                  params: { memberId: member.id },
                });
              }}
            >
              <View style={styles.cardHeader}>
                <View
                  style={[
                    styles.avatarCircle,
                    { backgroundColor: member.color },
                  ]}
                >
                  <Text style={styles.avatarEmoji}>{member.emoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.memberName}>
                    {member.name}{' '}
                    {isKid ? (
                      <Text style={styles.memberTag}>• dítě</Text>
                    ) : (
                      <Text style={styles.memberTag}>• dospělý</Text>
                    )}
                  </Text>
                  <Text style={styles.memberMeta}>
                    Aktuální role: {role.code}
                  </Text>
                </View>
              </View>

              <View style={styles.roleRow}>
                <Text style={styles.roleName}>{role.name}</Text>
                <Text style={styles.roleDesc}>
                  {isKid ? role.descriptionKids : role.descriptionAdult}
                </Text>
              </View>
            </Pressable>
          );
        })}

        {weeklyAssignments.length === 0 && (
          <Text style={styles.textMuted}>
            Tento týden tu podle přepínače nemá nikdo úkoly 😄
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    color: colors.text,
    ...typography.title,
  },
  subtitle: {
    color: colors.textMuted,
    marginTop: 4,
    ...typography.body,
  },
  row: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    color: colors.text,
    ...typography.body,
  },
  scroll: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarEmoji: {
    fontSize: 24,
  },
  memberName: {
    color: colors.text,
    ...typography.body,
    fontWeight: '600',
  },
  memberTag: {
    color: colors.textMuted,
    ...typography.small,
  },
  memberMeta: {
    color: colors.textMuted,
    ...typography.small,
    marginTop: 2,
  },
  roleRow: {
    marginTop: spacing.sm,
  },
  roleName: {
    color: colors.text,
    ...typography.body,
    marginBottom: 2,
  },
  roleDesc: {
    color: colors.textMuted,
    ...typography.body,
  },
  textMuted: {
    color: colors.textMuted,
    ...typography.body,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});