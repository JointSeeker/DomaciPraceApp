import React, { useMemo, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import {
    CHORE_ROLES,
    ChoreRoleCode,
    colors,
    FAMILY_MEMBERS,
    getWeeklyAssignments,
    MemberId,
    MemberType,
    radius,
    spacing,
    typography,
} from '../../constants/theme';

/**
 * Jednoduchý “katalog” úkolů pro jednotlivé role podle typu člena.
 * Později to klidně přesuneme do zvláštního souboru nebo do API.
 */
type RoleTasksByMemberType = {
  [K in MemberType]?: string[];
};

const DAILY_ROLE_TASKS: Record<ChoreRoleCode, RoleTasksByMemberType> = {
  A: {
    adult: [
      'Naplánovat dnešní jídlo',
      'Připravit večeři',
      'Zkontrolovat lednici (co chybí)',
      'Myčka po večeři',
    ],
    kid9: [
      'Prostřít stůl',
      'Odnést talíře po jídle',
      'Otřít stůl',
    ],
    kid6: [
      'Přinést ubrousky',
      'Dát kelímky / hrnky na stůl',
    ],
  },
  B: {
    adult: [
      'Vyndat myčku ráno',
      'Naložit myčku večer',
      'Umyt dřez a linku',
      'Zkontrolovat tříděný odpad',
    ],
    kid9: [
      'Vyndat příbory z myčky',
      'Roztřídit plast / papír',
    ],
    kid6: [
      'Dát židle ke stolu',
      'Posbírat krabičky a dát je na místo',
    ],
  },
  C: {
    adult: [
      'Vysát chodbu a jídelnu',
      'Vynést koše ze společných prostor',
      'Srovnat boty v předsíni',
    ],
    kid9: [
      'Uklidit hračky z jídelny',
      'Srovnat boty do párů',
    ],
    kid6: [
      'Složit deky',
      'Odnést cizí věci na svůj pokoj',
    ],
  },
  D: {
    adult: [
      'Umyt umyvadlo a WC',
      'Zkontrolovat sprchu / vanu',
      'Zapnout pračku (pokud je prádlo)',
      'Pověsit / sebrat prádlo',
    ],
    kid9: [
      'Roztřídit prádlo do košů',
      'Pověsit ručník na háček',
      'Doplnit toaletní papír',
    ],
    kid6: [
      'Dát pyžamo na své místo',
      'Donést špinavé prádlo do koše',
    ],
  },
  E: {
    adult: [
      'Krátký úklid ložnice (prach, noční stolky)',
      'Kontrola dětského pokoje (povlečení, okno)',
    ],
    kid9: [
      'Ustlat postel',
      'Uklidit psací stůl',
      'Připravit školní věci na zítra',
    ],
    kid6: [
      'Uklidit hračky v pokoji',
      'Plyšáky do koše / na postel',
      'Odnést sklenice / obaly do kuchyně',
    ],
  },
};

function findMember(memberId: MemberId) {
  return FAMILY_MEMBERS.find((m) => m.id === memberId)!;
}

function findRole(roleCode: ChoreRoleCode) {
  return CHORE_ROLES.find((r) => r.code === roleCode)!;
}

/**
 * Vrací úkoly pro danou roli a typ člena.
 */
function getTasksFor(memberType: MemberType, roleCode: ChoreRoleCode): string[] {
  const byRole = DAILY_ROLE_TASKS[roleCode];
  if (!byRole) return [];

  // přesný typ, jinak fallback kid6 -> kid9 atd.
  if (byRole[memberType]) return byRole[memberType] as string[];

  if (memberType === 'kid6' && byRole.kid9) {
    return byRole.kid9 as string[];
  }

  return [];
}

/**
 * Klíč úkolu – později se nám hodí i pro API.
 */
function makeTaskKey(memberId: MemberId, roleCode: ChoreRoleCode, index: number) {
  return `${memberId}:${roleCode}:${index}`;
}

export default function TodayChecklistScreen() {
  const [today] = useState(() => new Date());
  const [kidsAtHome, setKidsAtHome] = useState(true);

  // stav splněných úkolů pro dnešek (zatím jen v paměti)
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  const assignmentsWithTasks = useMemo(() => {
    const weekly = getWeeklyAssignments(today);

    const filtered = weekly.filter((a) => {
      if (kidsAtHome) return true;
      if (a.memberId === 'viktor' || a.memberId === 'aria') return false;
      return true;
    });

    return filtered
      .map((assignment) => {
        const member = findMember(assignment.memberId);
        const role = findRole(assignment.roleCode);

        const tasks = getTasksFor(member.type, assignment.roleCode);

        return {
          member,
          role,
          tasks,
        };
      })
      // pokud někdo pro danou roli nemá definované žádné denní úkoly,
      // klidně ho teď vyfiltrujeme – nebo necháme, ale bez úkolů.
      .filter((item) => item.tasks.length > 0);
  }, [today, kidsAtHome]);

  const handleToggleTask = (key: string) => {
    setCompleted((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    // později tady místo toho zavoláme API / uložíme do AsyncStorage
  };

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
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
        {assignmentsWithTasks.map(({ member, role, tasks }) => {
          const isKid = member.type === 'kid9' || member.type === 'kid6';

          const doneCount = tasks.reduce((acc, _, i) => {
            const key = makeTaskKey(member.id, role.code, i);
            return acc + (completed[key] ? 1 : 0);
          }, 0);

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
                  <Text style={styles.memberName}>
                    {member.name}{' '}
                    <Text style={styles.memberTag}>
                      • {isKid ? 'dítě' : 'dospělý'}
                    </Text>
                  </Text>
                  {member.age && (
                    <Text style={styles.memberAge}>{member.age} let</Text>
                  )}
                  <Text style={styles.roleNameInline}>
                    {role.emoji} {role.name}
                  </Text>
                </View>
                <View style={styles.counterPill}>
                  <Text style={styles.counterText}>
                    {doneCount}/{tasks.length}
                  </Text>
                </View>
              </View>

              <View style={styles.tasksWrapper}>
                {tasks.map((taskLabel, index) => {
                  const key = makeTaskKey(member.id, role.code, index);
                  const isDone = !!completed[key];

                  return (
                    <TouchableOpacity
                      key={key}
                      style={styles.taskRow}
                      onPress={() => handleToggleTask(key)}
                      activeOpacity={0.8}
                    >
                      <View
                        style={[
                          styles.checkbox,
                          isDone && styles.checkboxChecked,
                        ]}
                      >
                        {isDone && <Text style={styles.checkboxTick}>✓</Text>}
                      </View>
                      <Text
                        style={[
                          styles.taskLabel,
                          isDone && styles.taskLabelDone,
                        ]}
                      >
                        {taskLabel}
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
  roleNameInline: {
    marginTop: 2,
    color: colors.textMuted,
    ...typography.small,
  },
  counterPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    backgroundColor: colors.cardSoft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  counterText: {
    color: colors.text,
    ...typography.small,
  },
  tasksWrapper: {
    marginTop: spacing.sm,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cardSoft,
  },
  checkboxChecked: {
    backgroundColor: colors.accent,
    borderColor: colors.accentSoft,
  },
  checkboxTick: {
    color: '#fff',
    fontSize: 14,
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
