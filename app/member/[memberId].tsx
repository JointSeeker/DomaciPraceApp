import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View,
} from 'react-native';

import {
    ANIMAL_TASKS,
    CHORE_ROLES,
    colors,
    FAMILY_MEMBERS,
    getWeeklyAssignments,
    MemberId,
    radius,
    spacing,
    typography,
} from '../../constants/theme';

export default function MemberDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ memberId?: string }>();
  const memberId = (params.memberId || '') as MemberId;

  const member = FAMILY_MEMBERS.find((m) => m.id === memberId);

  const [today] = useState(() => new Date());
  const [showAnimalTasks, setShowAnimalTasks] = useState(true);

  const assignment = useMemo(() => {
    if (!member) return undefined;
    const weekly = getWeeklyAssignments(today);
    return weekly.find((w) => w.memberId === member.id);
  }, [member, today]);

  const role = useMemo(() => {
    if (!assignment) return undefined;
    return CHORE_ROLES.find((r) => r.code === assignment.roleCode);
  }, [assignment]);

  const isKid = member && (member.type === 'kid9' || member.type === 'kid6');

  const animalTasksForMember = useMemo(() => {
    if (!showAnimalTasks) return [];
    if (!member) return [];

    // děti = jen forKids, dospělí = vše
    if (isKid) {
      return ANIMAL_TASKS.filter((t) => t.forKids);
    }
    return ANIMAL_TASKS;
  }, [member, isKid, showAnimalTasks]);

  if (!member) {
    return (
      <View style={styles.container}>
        <Text style={styles.textError}>Člen rodiny nebyl nalezen.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.backLink} onPress={() => router.back()}>
          ← Zpět
        </Text>

        <View style={styles.memberRow}>
          <View
            style={[
              styles.avatarCircle,
              { backgroundColor: member.color },
            ]}
          >
            <Text style={styles.avatarEmoji}>{member.emoji}</Text>
          </View>
          <View>
            <Text style={styles.memberName}>{member.name}</Text>
            <Text style={styles.memberTag}>
              {isKid ? 'Dítě' : 'Dospělý'}
              {member.age ? ` • ${member.age} let` : ''}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
        {/* Týdenní role */}
        {role && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {role.emoji} Týdenní role: {role.name}
            </Text>
            <Text style={styles.cardBody}>
              {isKid ? role.descriptionKids : role.descriptionAdult}
            </Text>
          </View>
        )}

        {!role && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Tento týden nemá přiřazenou roli.</Text>
          </View>
        )}

        {/* Místo pro online checklist – zatím jen placeholder */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Denní úkoly (checklist)</Text>
          <Text style={styles.cardBody}>
            Tady bude seznam konkrétních úkolů včetně zaškrtávání a online
            synchronizace (kdo má co splněné).
          </Text>
          <Text style={styles.cardBodyMuted}>
            V dalším kroku sem napojíme úložiště (lokální + online).
          </Text>
        </View>

        {/* Zvířata & dřevo */}
        <View style={styles.card}>
          <View style={styles.rowSpace}>
            <Text style={styles.cardTitle}>Zvířata & dřevo</Text>
            <View style={styles.row}>
              <Text style={styles.cardBodyMuted}>Zobrazit úkoly</Text>
              <Switch
                value={showAnimalTasks}
                onValueChange={setShowAnimalTasks}
                thumbColor={showAnimalTasks ? colors.accent : '#fff'}
                trackColor={{
                  false: '#4B5563',
                  true: colors.accentSoft,
                }}
              />
            </View>
          </View>

          {animalTasksForMember.length === 0 && (
            <Text style={styles.cardBodyMuted}>
              Pro tento režim nejsou zobrazené žádné úkoly.
            </Text>
          )}

          {animalTasksForMember.map((task) => (
            <View key={task.id} style={styles.animalRow}>
              <Text style={styles.animalEmoji}>{task.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.animalTitle}>{task.title}</Text>
                <Text style={styles.animalDesc}>{task.description}</Text>
              </View>
            </View>
          ))}
        </View>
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
    paddingBottom: spacing.sm,
  },
  backLink: {
    color: colors.textMuted,
    ...typography.small,
    marginBottom: spacing.sm,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarEmoji: {
    fontSize: 28,
  },
  memberName: {
    color: colors.text,
    ...typography.subtitle,
  },
  memberTag: {
    color: colors.textMuted,
    ...typography.small,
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
  cardTitle: {
    color: colors.text,
    ...typography.body,
    marginBottom: spacing.sm,
  },
  cardBody: {
    color: colors.text,
    ...typography.body,
  },
  cardBodyMuted: {
    color: colors.textMuted,
    ...typography.small,
    marginTop: 4,
  },
  rowSpace: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  animalRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: spacing.sm,
  },
  animalEmoji: {
    fontSize: 22,
    marginRight: spacing.sm,
    marginTop: 2,
  },
  animalTitle: {
    color: colors.text,
    ...typography.body,
  },
  animalDesc: {
    color: colors.textMuted,
    ...typography.small,
  },
  textError: {
    color: colors.danger,
    ...typography.body,
    padding: spacing.lg,
  },
});