//
// "Týden" jako hlavní dashboard domácnosti.
// Zobrazuje:
//  - shrnutí dnešních úkolů (z /today endpointu)
//  - přehled členů a jejich dnešních úkolů
//  - dětskou gamifikaci: body + levely + odměny
//
// Architektura / data:
//
//  - TodayOverview (REST)   -> přehled dnešních rolí a úkolů
//  - KidsPoints (REST)      -> aktuální body dětí z backendu
//  - Rewards (REST)         -> konfigurovatelné odměny per level z backendu
//
// TODO nápady do budoucna:
//  - doplnit skutečné týdenní statistiky (součty za posledních 7 dní).
//  - přidat možnost kliknout na člena a zobrazit detail jeho úkolů/historie.
//  - přidat graf aktivity domácnosti (splněné úkoly / body v čase).

import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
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
import { useAuthContext } from '../../context/AuthContext';
import type {
  TodayMemberOverviewDto,
  TodayOverviewResponse,
} from '../../services/apiTypes';
import { restChoreApi } from '../../services/choreApi';
import {
  KidPointsEntryDto,
  kidsPointsApi,
} from '../../services/kidsPointsApi';
import {
  rewardsApi,
  type HouseholdRewardDto,
} from '../../services/rewardsApi';

// Pomocný typ pro spojení dětského člena + bodů + levelu + finální odměny
interface KidWithLevel {
  memberId: string;
  name: string;
  emoji: string | null;
  color: string | null;
  totalPoints: number;

  // level logika
  level: number;
  currentLevelMin: number;
  nextLevelAt: number;
  progressToNext: number; // 0–1

  // lidsky čitelný popis levelu + text odměny pro tento level
  title: string;
  rewardHint: string; // finální text: buď z backendu, nebo default z FE
}

// Výpočet levelu na základě bodů.
// Tohle je čistě FE logika, kdykoliv ji můžeš v budoucnu přesunout / změnit
// (např. do backendu, nebo do nějaké konfigurační tabulky).
function computeLevelInfo(points: number) {
  // Základní schéma:
  // level = floor(points / 10) + 1
  // 0–9   => level 1
  // 10–19 => level 2
  // 20–29 => level 3
  // ...
  const level = Math.floor(points / 10) + 1;
  const currentLevelMin = (level - 1) * 10;
  const nextLevelAt = level * 10;

  const span = nextLevelAt - currentLevelMin || 1;
  const progressToNext = Math.min(
    1,
    Math.max(0, (points - currentLevelMin) / span),
  );

  // Pár hezkých názvů, ať to dětem líp zní.
  const titles = [
    'Pomocník nováček',        // lvl 1
    'Šikovný pomocník',        // lvl 2
    'Domácí hrdina',           // lvl 3
    'Superhrdina domácnosti',  // lvl 4
    'Legenda domácích prací',  // lvl 5+
  ];

  // Default odměny – tohle je jen fallback, když nejsou žádné nastavené v backendu.
  const rewards = [
    'Nálepka nebo malá dobrůtka',
    'Vybrat film na večer',
    'Extra 30 minut hraní',
    'Vybrat společnou aktivitu',
    'Velká odměna dle domluvy s rodiči',
  ];

  // Abychom nepřelezli pole, použijeme poslední záznam pro všechny vyšší levely.
  const index = Math.min(level - 1, titles.length - 1);

  return {
    level,
    currentLevelMin,
    nextLevelAt,
    progressToNext,
    title: titles[index],
    rewardHint: rewards[index], // default text odměny (přepíše se custom hodnotou z backendu, pokud existuje)
  };
}

// Formátování dne (dnes) do textu – čistě pro UX.
function formatDate(date: Date) {
  return date.toLocaleDateString('cs-CZ', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
  });
}

export default function WeekDashboardScreen() {
  const { today, currentHouseholdId } = useAppContext();
  const { user, isAdult, isKid, member: meMember } = useAuthContext();

  // fallback pro dev – dokud není UI pro výběr domácnosti
  // TODO: až bude UI na výběr domácnosti, tohle se zjednoduší na currentHouseholdId.
  const householdId = currentHouseholdId ?? '1';

  // === Stav pro dashboard ==========================================

  const [loading, setLoading] = useState(true); // loading hlavního přehledu
  const [error, setError] = useState<string | null>(null);

  // Dnešní přehled úkolů a rolí
  const [overview, setOverview] = useState<TodayOverviewResponse | null>(
    null,
  );

  // Body dětí z backendu (kidsPointsApi)
  const [kidsPoints, setKidsPoints] = useState<KidPointsEntryDto[]>([]);

  // Odměny pro levely z backendu (per domácnost)
  const [rewards, setRewards] = useState<HouseholdRewardDto[]>([]);
  const [rewardsLoading, setRewardsLoading] = useState(false);

  const todayStr = useMemo(
    () => today.toISOString().slice(0, 10),
    [today],
  );

  // === 1) Načtení dashboard dat (dnešní přehled + body dětí) =======
  //
  // Zde taháme dvě věci paralelně:
  //  - TodayOverview (přehled dnešních úkolů a rolí)
  //  - KidsPoints (aktuální body dětí)
  useEffect(() => {
    let isMounted = true;

    async function load() {
      if (!householdId) return;

      setLoading(true);
      setError(null);

      try {
        const [todayData, kidsData] = await Promise.all([
          restChoreApi.getTodayOverview({
            householdId,
            date: todayStr,
          }),
          kidsPointsApi.getForHousehold(householdId),
        ]);

        if (!isMounted) return;

        setOverview(todayData);
        setKidsPoints(kidsData.kids);
      } catch (e: any) {
        console.error(e);
        if (!isMounted) return;
        setError(
          e?.message ??
            'Nepodařilo se načíst přehled pro hlavní stránku.',
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [householdId, todayStr]);

  // === 2) Načtení odměn pro domácnost ==============================
  //
  // Tohle je nezávislé volání – může se načíst zvlášť, klidně i později.
  // Smysl:
  //  - rodič si v Settings nastaví odměny pro levely
  //  - tady je jen čteme a zobrazujeme v dashboardu
  useEffect(() => {
    let isMounted = true;

    async function loadRewards() {
      if (!householdId) return;

      try {
        setRewardsLoading(true);
        const res = await rewardsApi.getRewards(householdId);
        if (!isMounted) return;
        setRewards(res.rewards);
      } catch (e) {
        console.error('Nepodařilo se načíst odměny pro domácnost', e);
        // nehážeme error do hlavního "error", protože dashboard má fungovat i bez odměn
      } finally {
        if (isMounted) setRewardsLoading(false);
      }
    }

    loadRewards();

    return () => {
      isMounted = false;
    };
  }, [householdId]);

  // === 3) Derived data: obecné statistiky ==========================

  const membersToday: TodayMemberOverviewDto[] = useMemo(() => {
    if (!overview) return [];
    return overview.members;
  }, [overview]);

  const totalTasks = useMemo(() => {
    if (!overview) return 0;
    return overview.members.reduce(
      (acc, m) => acc + m.tasks.length,
      0,
    );
  }, [overview]);

  const doneTasks = useMemo(() => {
    if (!overview) return 0;
    return overview.members.reduce(
      (acc, m) => acc + m.tasks.filter((t) => t.completed).length,
      0,
    );
  }, [overview]);

  const completionRate = useMemo(() => {
    if (totalTasks === 0) return 0;
    return doneTasks / totalTasks;
  }, [doneTasks, totalTasks]);

  // Dětské members z TodayOverview (kvůli roli, emoji, barvě)
  const kidMembersToday: TodayMemberOverviewDto[] = useMemo(() => {
    return membersToday.filter(
      (m) => m.memberType === 'kid9' || m.memberType === 'kid6',
    );
  }, [membersToday]);

  // === 4) Spojení info o dětech (Today) + body (kidsPointsApi)
  //        + levely (computeLevelInfo) + odměny z backendu ==========
  const kidsWithLevels: KidWithLevel[] = useMemo(() => {
    if (!kidMembersToday.length) return [];

    return kidMembersToday.map((m) => {
      // Najdeme záznam s body pro daného člena (kidPointsApi).
      const pointsEntry =
        kidsPoints.find((kp) => kp.memberId === m.memberId) || null;
      const totalPoints = pointsEntry?.totalPoints ?? 0;

      // Spočítáme level a default názvy/odměny na základě bodů.
      const levelInfo = computeLevelInfo(totalPoints);

      // Pokusíme se k danému levelu najít custom odměnu z backendu.
      // Pokud existuje, použijeme ji místo default rewardHint.
      const rewardForLevel = rewards.find(
        (r) => r.level === levelInfo.level,
      );

      const finalRewardText =
        rewardForLevel?.rewardText ?? levelInfo.rewardHint;

      return {
        memberId: m.memberId,
        name: m.memberName,
        emoji: m.memberEmoji,
        color: m.memberColor,
        totalPoints,
        level: levelInfo.level,
        currentLevelMin: levelInfo.currentLevelMin,
        nextLevelAt: levelInfo.nextLevelAt,
        progressToNext: levelInfo.progressToNext,
        title: levelInfo.title,
        rewardHint: finalRewardText,
      };
    });
  }, [kidMembersToday, kidsPoints, rewards]);

  const isLoadingState = loading && !overview;

  // === Stavy načítání / bez domácnosti =============================

  if (!householdId) {
    return (
      <View style={styles.center}>
        <Text style={styles.textMuted}>
          Není vybraná žádná domácnost.
        </Text>
      </View>
    );
  }

  if (isLoadingState) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.textMuted}>
          Připravujeme přehled pro tvoji domácnost…
        </Text>
      </View>
    );
  }

  // === UI – dashboard =============================================

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
        {/* Hlavička dashboardu */}
        <View style={styles.header}>
          <Text style={styles.title}>Domácí přehled – týden</Text>
          <Text style={styles.subtitle}>
            Dnes je {formatDate(today)}. Tady máš rychlý přehled, co se
            doma děje.
          </Text>

          {user && (
            <Text style={styles.greeting}>
              {isAdult
                ? `Ahoj ${user.name}, koukneme na to, jak domácnost šlape.`
                : `Ahoj ${user.name}, tady vidíš, jak si vedeš v domácí zóně.`}
            </Text>
          )}

          {error && (
            <Text style={styles.errorText}>{error}</Text>
          )}
        </View>

        {/* Karta: dnešní shrnutí */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Dnešní shrnutí</Text>

          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Splněno úkolů</Text>
              <Text style={styles.bigValue}>
                {doneTasks}/{totalTasks}
              </Text>
            </View>
            <View style={styles.progressContainer}>
              <Text style={styles.label}>Plnění dne</Text>
              <View style={styles.progressBarBackground}>
                <View
                  style={[
                    styles.progressBarFill,
                    { flex: completionRate || 0 },
                  ]}
                />
                <View
                  style={[
                    styles.progressBarRemainder,
                    { flex: 1 - (completionRate || 0) },
                  ]}
                />
              </View>
              <Text style={styles.progressLabel}>
                {Math.round((completionRate || 0) * 100)}%
              </Text>
            </View>
          </View>

          <Text style={styles.smallHint}>
            Tip: pokud chcete víc detailů o dnešních úkolech, koukni na
            záložku <Text style={styles.inlineAccent}>Dnes</Text>.
          </Text>
        </View>

        {/* Karta: členové dnes */}
        {membersToday.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Členové & dnešní úkoly</Text>

            {membersToday.map((m) => {
              const total = m.tasks.length;
              const done = m.tasks.filter((t) => t.completed).length;
              const ratio = total === 0 ? 0 : done / total;
              const isMe =
                meMember && meMember.id === m.memberId;

              const isKidMember =
                m.memberType === 'kid9' || m.memberType === 'kid6';

              return (
                <View key={m.memberId} style={styles.memberRow}>
                  <View
                    style={[
                      styles.memberAvatar,
                      {
                        backgroundColor:
                          m.memberColor || colors.cardSoft,
                      },
                      isMe && {
                        borderColor: colors.accent,
                        borderWidth: 2,
                      },
                    ]}
                  >
                    <Text style={styles.memberEmoji}>
                      {m.memberEmoji}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.memberName}>
                      {m.memberName}
                      {isMe ? ' (to jsi ty)' : ''}
                    </Text>
                    <Text style={styles.memberMeta}>
                      Role: {m.roleName} ({m.roleCode})
                      {isKidMember ? ' • dítě' : ' • dospělý'}
                    </Text>
                    <Text style={styles.memberMeta}>
                      Úkoly: {done}/{total}
                    </Text>
                    <View style={styles.memberProgressBar}>
                      <View
                        style={[
                          styles.memberProgressFill,
                          { flex: ratio || 0 },
                        ]}
                      />
                      <View
                        style={[
                          styles.memberProgressRemainder,
                          { flex: 1 - (ratio || 0) },
                        ]}
                      />
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Karta: děti – body, levely, odměny */}
        {kidsWithLevels.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Děti – body, levely & odměny</Text>
            <Text style={styles.cardSubtitle}>
              Tohle je gamifikovaná část pro děti – body za pomoc, levely a
              odměny. Detailní správa bodů je v záložce{' '}
              <Text style={styles.inlineAccent}>Děti</Text>.
            </Text>

            {rewardsLoading && (
              <Text style={styles.smallHint}>
                Načítám nastavené odměny z backendu…
              </Text>
            )}

            {kidsWithLevels.map((kid) => {
              const isMe =
                isKid &&
                meMember &&
                meMember.id === kid.memberId;

              return (
                <View key={kid.memberId} style={styles.kidRow}>
                  <View
                    style={[
                      styles.kidAvatar,
                      {
                        backgroundColor:
                          kid.color || colors.cardSoft,
                      },
                      isMe && {
                        borderColor: colors.accent,
                        borderWidth: 2,
                      },
                    ]}
                  >
                    <Text style={styles.kidEmoji}>
                      {kid.emoji || '🧒'}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.kidName}>
                      {kid.name}
                      {isMe ? ' (to jsi ty)' : ''}
                    </Text>
                    <Text style={styles.kidMeta}>
                      Level {kid.level} – {kid.title}
                    </Text>
                    <Text style={styles.kidPoints}>
                      {kid.totalPoints} bodů
                    </Text>

                    <View style={styles.levelBar}>
                      <View
                        style={[
                          styles.levelFill,
                          { flex: kid.progressToNext || 0 },
                        ]}
                      />
                      <View
                        style={[
                          styles.levelRemainder,
                          { flex: 1 - (kid.progressToNext || 0) },
                        ]}
                      />
                    </View>
                    <Text style={styles.levelLabel}>
                      Pro další level: {kid.nextLevelAt - kid.totalPoints} bodů
                      (další level v {kid.nextLevelAt} bodech)
                    </Text>
                    <Text style={styles.rewardHint}>
                      Odměna: {kid.rewardHint}
                    </Text>
                  </View>
                </View>
              );
            })}

            {isAdult && (
              <Text style={styles.smallHint}>
                Tip pro rodiče: odměny pro jednotlivé levely můžeš upravit
                v záložce <Text style={styles.inlineAccent}>Nastavení</Text>.
              </Text>
            )}
          </View>
        )}

        {/* TODO: sem se v budoucnu dá přidat weekly přehled:
            - součet splněných úkolů za posledních 7 dní
            - graf "aktivita domácnosti"
            - přehled, kolikrát měl kdo jakou roli
        */}
      </ScrollView>
    </View>
  );
}

// === Stylování =====================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  header: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    color: colors.text,
    ...typography.title,
  },
  subtitle: {
    color: colors.textMuted,
    ...typography.body,
    marginTop: spacing.xs,
  },
  greeting: {
    color: colors.text,
    ...typography.small,
    marginTop: spacing.sm,
  },
  errorText: {
    color: '#fca5a5',
    ...typography.small,
    marginTop: spacing.sm,
  },
  textMuted: {
    color: colors.textMuted,
    ...typography.body,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: {
    color: colors.text,
    ...typography.body,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  cardSubtitle: {
    color: colors.textMuted,
    ...typography.small,
    marginBottom: spacing.sm,
  },
  label: {
    color: colors.textMuted,
    ...typography.small,
  },
  bigValue: {
    color: colors.text,
    ...typography.title,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  progressContainer: {
    flex: 1,
    marginLeft: spacing.md,
  },
  progressBarBackground: {
    flexDirection: 'row',
    height: 10,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: spacing.xs,
  },
  progressBarFill: {
    backgroundColor: colors.accent,
  },
  progressBarRemainder: {
    backgroundColor: colors.cardSoft,
  },
  progressLabel: {
    color: colors.textMuted,
    ...typography.small,
    marginTop: spacing.xs,
  },
  smallHint: {
    color: colors.textMuted,
    ...typography.small,
    marginTop: spacing.sm,
  },
  inlineAccent: {
    color: colors.accent,
  },

  // Členové
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  memberAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  memberEmoji: {
    fontSize: 24,
  },
  memberName: {
    color: colors.text,
    ...typography.body,
    fontWeight: '600',
  },
  memberMeta: {
    color: colors.textMuted,
    ...typography.small,
  },
  memberProgressBar: {
    flexDirection: 'row',
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: spacing.xs,
  },
  memberProgressFill: {
    backgroundColor: colors.accent,
  },
  memberProgressRemainder: {
    backgroundColor: colors.cardSoft,
  },

  // Děti – body & levely
  kidRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: spacing.sm,
  },
  kidAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  kidEmoji: {
    fontSize: 24,
  },
  kidName: {
    color: colors.text,
    ...typography.body,
    fontWeight: '600',
  },
  kidMeta: {
    color: colors.textMuted,
    ...typography.small,
  },
  kidPoints: {
    color: colors.accent,
    ...typography.body,
    marginTop: spacing.xs,
  },
  levelBar: {
    flexDirection: 'row',
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: spacing.xs,
  },
  levelFill: {
    backgroundColor: colors.accent,
  },
  levelRemainder: {
    backgroundColor: colors.cardSoft,
  },
  levelLabel: {
    color: colors.textMuted,
    ...typography.small,
    marginTop: spacing.xs,
  },
  rewardHint: {
    color: colors.text,
    ...typography.small,
    marginTop: spacing.xs,
  },
});