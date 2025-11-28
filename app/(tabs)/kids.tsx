import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
    colors,
    MemberId,
    radius,
    spacing,
    typography,
} from '../../constants/theme';
import { usePersistentState } from '../../hooks/usePersistentState';
import { getKidsOverviewForWeek } from '../../services/choreService';

type KidsPoints = Record<MemberId, number>;

const KID_IDS: MemberId[] = ['viktor', 'aria'];

export default function KidsScreen() {
  const today = useMemo(() => new Date(), []);
 const [points, setPoints] = usePersistentState<KidsPoints>('kids_points', {
  vlasta: 0,
  ludva: 0,
  terezka: 0,
  viktor: 0,
  aria: 0,
  });

  const kidsOverview = useMemo(() => getKidsOverviewForWeek(today), [today]);

  const handleAddPoint = (id: MemberId) => {
    if (!KID_IDS.includes(id)) return;
    setPoints((prev) => ({
      ...prev,
      [id]: prev[id] + 1,
    }));
  };

  const handleRemovePoint = (id: MemberId) => {
    if (!KID_IDS.includes(id)) return;
    setPoints((prev) => ({
      ...prev,
      [id]: Math.max(0, prev[id] - 1),
    }));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Dětská zóna 👧🧒</Text>
        <Text style={styles.subtitle}>
          Tady vidí Viktor a Aria, co mají tento týden na starost
          a kolik mají bodů za pomoc.
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
        {kidsOverview.map(({ member, role }) => (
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
                <Text style={styles.memberRole}>
                  Tento týden má roli: {role.name} ({role.code})
                </Text>
              </View>
            </View>

            <View style={styles.pointsRow}>
              <Text style={styles.pointsLabel}>Body za pomoc:</Text>
              <Text style={styles.pointsValue}>
                {member.id === 'viktor'
                  ? points.viktor
                  : member.id === 'aria'
                  ? points.aria
                  : 0}
              </Text>
            </View>

            {KID_IDS.includes(member.id) && (
              <View style={styles.pointsButtonsRow}>
                <Pressable
                  style={[styles.pointsButton, styles.pointsButtonMinus]}
                  onPress={() => handleRemovePoint(member.id)}
                >
                  <Text style={styles.pointsButtonText}>−1</Text>
                </Pressable>
                <Pressable
                  style={[styles.pointsButton, styles.pointsButtonPlus]}
                  onPress={() => handleAddPoint(member.id)}
                >
                  <Text style={styles.pointsButtonText}>+1</Text>
                </Pressable>
              </View>
            )}
          </View>
        ))}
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
  memberRole: {
    color: colors.textMuted,
    ...typography.small,
    marginTop: 2,
  },
  pointsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  pointsLabel: {
    color: colors.text,
    ...typography.body,
    flex: 1,
  },
  pointsValue: {
    color: colors.accent,
    ...typography.title,
  },
  pointsButtonsRow: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    gap: spacing.sm,
  } as any,
  pointsButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointsButtonMinus: {
    backgroundColor: colors.cardSoft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pointsButtonPlus: {
    backgroundColor: colors.accentSoft,
  },
  pointsButtonText: {
    color: colors.text,
    ...typography.body,
    fontWeight: '600',
  },
});