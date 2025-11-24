import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { usePersistentState } from '../../hooks/usePersistentState';

type KidsPoints = {
  viktor: number;
  aria: number;
};

const KID_IDS: MemberId[] = ['viktor', 'aria'];

/**
 * Najde člena rodiny podle ID – používáme jen děti.
 */
function findMember(id: MemberId) {
  return FAMILY_MEMBERS.find((m) => m.id === id)!;
}

function findRole(roleCode: ChoreRoleCode) {
  return CHORE_ROLES.find((r) => r.code === roleCode)!;
}

/**
 * Pro daný týden spočítá, jakou roli mají děti.
 */
function getKidsWeeklyRoles(date: Date) {
  const allAssignments = getWeeklyAssignments(date);

  return allAssignments.filter((a) => KID_IDS.includes(a.memberId));
}

export default function KidsScreen() {
  const today = useMemo(() => new Date(), []);
  const [points, setPoints] = usePersistentState<KidsPoints>('kids_points', {
    viktor: 0,
    aria: 0,
  });

  const kidsRoles = useMemo(() => getKidsWeeklyRoles(today), [today]);

  const handleAddPoint = (id: MemberId) => {
    if (id !== 'viktor' && id !== 'aria') return;
    setPoints((prev) => ({
      ...prev,
      [id]: prev[id] + 1,
    }));
  };

  const handleRemovePoint = (id: MemberId) => {
    if (id !== 'viktor' && id !== 'aria') return;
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
        {kidsRoles.map((assignment) => {
          const member = findMember(assignment.memberId);
          const role = findRole(assignment.roleCode);
          const memberPoints =
            assignment.memberId === 'viktor'
              ? points.viktor
              : points.aria;

          return (
            <View key={member.id} style={styles.card}>
              {/* Hlavička dítěte */}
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
                    <Text style={styles.memberTag}>
                      • {member.age ? `${member.age} let` : 'dítě'}
                    </Text>
                  </Text>
                  <Text style={styles.roleNameSmall}>
                    Tento týden má roli: {role.emoji} {role.name}
                  </Text>
                </View>
              </View>

              {/* Popis úkolů pro děti */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Co má tento týden dělat</Text>
                <Text style={styles.sectionText}>{role.descriptionKids}</Text>
              </View>

              {/* Body */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Body za pomoc</Text>
                <Text style={styles.pointsLabel}>
                  Nasbíráno: <Text style={styles.pointsValue}>{memberPoints}</Text> bodů
                </Text>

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
                    <Text style={styles.pointsButtonText}>+1 bod</Text>
                  </Pressable>
                </View>

                <Text style={styles.pointsHint}>
                  Za každý splněný úkol nebo hezkou pomoc přičti bod.
                  Po dosažení třeba 10 bodů může být společná odměna 🎁
                </Text>
              </View>
            </View>
          );
        })}

        {kidsRoles.length === 0 && (
          <Text style={styles.textMuted}>
            Tento týden podle rotace nemají děti přiřazenou roli.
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
    fontSize: 26,
  },
  memberName: {
    color: colors.text,
    ...typography.subtitle,
  },
  memberTag: {
    color: colors.textMuted,
    ...typography.small,
  },
  roleNameSmall: {
    color: colors.textMuted,
    ...typography.small,
    marginTop: 2,
  },
  section: {
    marginTop: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    ...typography.body,
    fontWeight: '600',
    marginBottom: 4,
  },
  sectionText: {
    color: colors.textMuted,
    ...typography.body,
  },
  pointsLabel: {
    color: colors.text,
    ...typography.body,
    marginTop: spacing.sm,
  },
  pointsValue: {
    color: colors.accent,
    fontWeight: '700',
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
    ...typography.subtitle,
  },
  pointsHint: {
    color: colors.textMuted,
    ...typography.small,
    marginTop: spacing.sm,
  },
  textMuted: {
    color: colors.textMuted,
    ...typography.body,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});