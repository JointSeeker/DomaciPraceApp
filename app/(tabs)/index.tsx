import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import {
  CHORE_ROLES,
  ChoreRoleCode,
  colors,
  FAMILY_MEMBERS,
  getWeeklyAssignments,
  MemberId,
  radius,
  spacing,
  typography,
} from '../../constants/theme';

function formatDateRangeForWeek(date: Date) {
  const day = date.getDay(); // 0 = Neděle, 1 = Pondělí...
  const diffToMonday = (day + 6) % 7; // kolik dní zpět na pondělí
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

function findMember(memberId: MemberId) {
  return FAMILY_MEMBERS.find((m) => m.id === memberId)!;
}

function findRole(roleCode: ChoreRoleCode) {
  return CHORE_ROLES.find((r) => r.code === roleCode)!;
}

export default function HomeScreen() {
  const router = useRouter();

  const [today] = useState(() => new Date());
  const [kidsAtHome, setKidsAtHome] = useState(true);

  const weeklyAssignments = useMemo(() => {
    const raw = getWeeklyAssignments(today);

    return raw.filter((a) => {
      if (kidsAtHome) return true;

      // když nejsou děti doma → schovat Viktora a Ariu
      if (a.memberId === 'viktor' || a.memberId === 'aria') return false;
      return true;
    });
  }, [today, kidsAtHome]);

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
        {weeklyAssignments.map((assignment) => {
          const member = findMember(assignment.memberId);
          const role = findRole(assignment.roleCode);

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
                  {member.age && (
                    <Text style={styles.memberAge}>{member.age} let</Text>
                  )}
                </View>
                <Text style={styles.roleEmoji}>{role.emoji}</Text>
              </View>

              <View style={styles.roleBody}>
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
    flex: 1,
    marginRight: spacing.md,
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
    ...typography.subtitle,
  },
  memberTag: {
    color: colors.textMuted,
    ...typography.small,
  },
  memberAge: {
    color: colors.textMuted,
    ...typography.small,
  },
  roleEmoji: {
    fontSize: 28,
  },
  roleBody: {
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