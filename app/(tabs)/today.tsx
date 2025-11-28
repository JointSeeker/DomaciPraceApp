import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  colors,
  radius,
  spacing,
  typography,
} from '../../constants/theme';

import { useAppContext } from '../../context/AppContext';
import type { TodayMemberOverviewDto, TodayOverviewResponse } from '../../services/apiTypes';
import { restChoreApi } from '../../services/choreApi';

type CompletedMap = Record<string, boolean>; // "memberId:taskTemplateId" -> done

function makeKey(memberId: string, taskId: string) {
  return `${memberId}:${taskId}`;
}

export default function TodayChecklistScreen() {
  const { today, kidsAtHome, setKidsAtHome, currentHouseholdId } = useAppContext();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [overview, setOverview] = useState<TodayOverviewResponse | null>(null);
  const [completedMap, setCompletedMap] = useState<CompletedMap>({});

  const todayStr = useMemo(
    () => today.toISOString().slice(0, 10), // YYYY-MM-DD
    [today],
  );

  // 1) Načtení overview z backendu
  useEffect(() => {
    let isMounted = true;

    async function load() {
      if (!currentHouseholdId) return;
      setLoading(true);
      setError(null);

      try {
        const data = await restChoreApi.getTodayOverview({
          householdId: currentHouseholdId,
          date: todayStr,
        });

        if (!isMounted) return;

        setOverview(data);

        // inicializace completedMap podle backendu
        const initial: CompletedMap = {};
        data.members.forEach((m) => {
          m.tasks.forEach((t) => {
            const key = makeKey(m.memberId, t.id);
            initial[key] = t.completed;
          });
        });
        setCompletedMap(initial);
      } catch (e: any) {
        if (!isMounted) return;
        console.error(e);
        setError(e?.message ?? 'Nepodařilo se načíst dnešní checklist.');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [currentHouseholdId, todayStr]);

  // 2) Filtrování podle "kidsAtHome"
  const membersToShow: TodayMemberOverviewDto[] = useMemo(() => {
    if (!overview) return [];
    return overview.members.filter((member) => {
      if (kidsAtHome) return true;
      if (member.memberName.toLowerCase().includes('viktor')) return false;
      if (member.memberName.toLowerCase().includes('aria')) return false;
      return true;
    });
  }, [overview, kidsAtHome]);

  // 3) Toggle úkolu – optimistic UI + volání API
  const handleToggleTask = async (member: TodayMemberOverviewDto, taskId: string) => {
    if (!overview || !currentHouseholdId) return;

    const key = makeKey(member.memberId, taskId);
    const prevDone = !!completedMap[key];
    const nextDone = !prevDone;

    // optimistic update
    setCompletedMap((prev) => ({
      ...prev,
      [key]: nextDone,
    }));

    try {
      await restChoreApi.toggleTaskCompletion({
        householdId: currentHouseholdId,
        memberId: member.memberId,
        taskTemplateId: taskId,
        date: todayStr,
        done: nextDone,
      });
    } catch (e) {
      console.error(e);
      // revert na předchozí stav
      setCompletedMap((prev) => ({
        ...prev,
        [key]: prevDone,
      }));
      setError('Nepodařilo se uložit změnu. Zkus to prosím znovu.');
    }
  };

  // 4) UI

  if (!currentHouseholdId) {
    return (
      <View style={styles.center}>
        <Text style={styles.textMuted}>
          Není vybraná žádná domácnost.
        </Text>
      </View>
    );
  }

  if (loading && !overview) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.textMuted}>Načítám dnešní checklist…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Dnešní checklist</Text>
        <Text style={styles.subtitle}>
          {today.toLocaleDateString('cs-CZ', {
            weekday: 'long',
            day: '2-digit',
            month: '2-digit',
          })}
        </Text>

        <View style={styles.row}>
          <Text style={styles.label}>Děti jsou tento týden u nás</Text>
          <Switch
            value={kidsAtHome}
            onValueChange={setKidsAtHome}
            thumbColor={kidsAtHome ? colors.accent : '#fff'}
            trackColor={{ false: '#4B5563', true: colors.accentSoft }}
          />
        </View>

        {error && (
          <Text style={styles.errorText}>{error}</Text>
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
        {membersToShow.map((member) => {
          const memberTasks = member.tasks;
          const doneCount = memberTasks.filter((t) =>
            completedMap[makeKey(member.memberId, t.id)],
          ).length;

          return (
            <View key={member.memberId} style={styles.card}>
              <View style={styles.cardHeader}>
                <View
                  style={[
                    styles.avatarCircle,
                    { backgroundColor: member.memberColor || colors.cardSoft },
                  ]}
                >
                  <Text style={styles.avatarEmoji}>{member.memberEmoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.memberName}>{member.memberName}</Text>
                  <Text style={styles.memberTag}>
                    {member.roleName} • role {member.roleCode}
                  </Text>
                </View>
                <View style={styles.counterPill}>
                  <Text style={styles.counterText}>
                    {doneCount}/{memberTasks.length}
                  </Text>
                </View>
              </View>

              <View style={styles.tasksWrapper}>
                {memberTasks.map((task) => {
                  const isDone = !!completedMap[makeKey(member.memberId, task.id)];

                  return (
                    <TouchableOpacity
                      key={task.id}
                      style={styles.taskRow}
                      onPress={() => handleToggleTask(member, task.id)}
                      activeOpacity={0.8}
                    >
                      <View
                        style={[
                          styles.checkbox,
                          isDone && styles.checkboxChecked,
                        ]}
                      >
                        {isDone && (
                          <Text style={styles.checkboxTick}>✓</Text>
                        )}
                      </View>
                      <Text
                        style={[
                          styles.taskLabel,
                          isDone && styles.taskLabelDone,
                        ]}
                      >
                        {task.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          );
        })}

        {membersToShow.length === 0 && (
          <Text style={styles.textMuted}>
            Dnes tu podle nastavení nemá nikdo žádné úkoly 😄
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
  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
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
    marginTop: 2,
  },
  counterPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    backgroundColor: colors.cardSoft,
  },
  counterText: {
    color: colors.text,
    ...typography.small,
  },
  tasksWrapper: {
    marginTop: spacing.sm,
    gap: spacing.xs,
  } as any,
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  checkboxTick: {
    color: colors.text,
    fontWeight: '700',
  },
  taskLabel: {
    color: colors.text,
    ...typography.body,
    flex: 1,
  },
  taskLabelDone: {
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  textMuted: {
    color: colors.textMuted,
    ...typography.body,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  errorText: {
    color: '#fca5a5',
    ...typography.small,
    marginTop: spacing.sm,
  },
});