import React, { useMemo } from 'react';
import {
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { usePersistentState } from '../../hooks/usePersistentState';

import {
    colors,
    radius,
    spacing,
    typography,
} from '../../constants/theme';
import { useAppContext } from '../../context/AppContext';
import {
    getTodayOverviewForHousehold,
    MemberDayOverview,
} from '../../services/choreService';

export default function TodayChecklistScreen() {
const { today, kidsAtHome, setKidsAtHome } = useAppContext();

  const todayKey = useMemo(
    () => today.toISOString().slice(0, 10), // např. "2025-11-22"
    [today],
  );

  // stav splněných úkolů pro dnešek – uložený v AsyncStorage
  const [completed, setCompleted, hydrated] =
    usePersistentState<Record<string, boolean>>(
      `today_completed_${todayKey}`,
      {},
    );

  const assignmentsWithTasks: MemberDayOverview[] = useMemo(() => {
    const overview = getTodayOverviewForHousehold(today);

    const filtered = overview.filter(({ member }) => {
      if (kidsAtHome) return true;
      if (member.id === 'viktor' || member.id === 'aria') return false;
      return true;
    });

    // schováme ty, kteří pro dnešek nemají žádný úkol
    return filtered.filter((item) => item.tasks.length > 0);
  }, [today, kidsAtHome]);

  const handleToggleTask = (taskId: string) => {
    setCompleted((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
    // později tady místo toho zavoláme API / uložíme do AsyncStorage
  };

  return (
    <View style={styles.container}>
      {!hydrated ? (
        <Text style={styles.textMuted}>
          Načítám dnešní checklist…
        </Text>
      ) : (
        <>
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
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={{ paddingBottom: spacing.xl }}
          >
            {assignmentsWithTasks.map(({ member, role, tasks }) => {
              const doneCount = tasks.filter((t) => !!completed[t.id]).length;

              return (
                <View key={member.id} style={styles.card}>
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
                      <Text style={styles.memberName}>{member.name}</Text>
                      <Text style={styles.memberTag}>
                        {role.name} • dnešní role
                      </Text>
                    </View>
                    <View style={styles.counterPill}>
                      <Text style={styles.counterText}>
                        {doneCount}/{tasks.length}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.tasksWrapper}>
                    {tasks.map((task) => {
                      const isDone = !!completed[task.id];

                      return (
                        <TouchableOpacity
                          key={task.id}
                          style={styles.taskRow}
                          onPress={() => handleToggleTask(task.id)}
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

            {assignmentsWithTasks.length === 0 && (
              <Text style={styles.textMuted}>
                Dnes tu podle nastavení nemá nikdo žádné úkoly 😄
              </Text>
            )}
          </ScrollView>
        </>
      )}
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
});