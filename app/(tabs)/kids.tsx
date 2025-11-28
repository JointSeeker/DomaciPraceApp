//
// "Dětská zóna" – Viktor a Aria.
// Bere data o rolích + úkolech z backendu (stejný endpoint jako Today)
// a body za pomoc (gamifikace) už ukládáme i na backend.
//
// Lokálně (AsyncStorage) držíme jen cache, aby appka působila rychle a
// offline-friendly.
//
// TODO nápady:
// - Zobrazit historii bodů z household_member_point_events.
// - Přidat odměny za určitý počet bodů (definované rodičem).
// - Přidat přehled "splněno úkolů X/Y" za poslední dny, ne jen dnešek.

import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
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
import { usePersistentState } from '../../hooks/usePersistentState';
import type {
  TodayMemberOverviewDto,
  TodayOverviewResponse,
} from '../../services/apiTypes';
import { restChoreApi } from '../../services/choreApi';
import { KidPointEventDto, kidsPointsApi } from '../../services/kidsPointsApi';

type KidId = 'viktor' | 'aria';

type KidsPoints = {
  viktor: number;
  aria: number;
};

const KID_IDS: KidId[] = ['viktor', 'aria'];

export default function KidsScreen() {
  const { today, currentHouseholdId } = useAppContext();
  const { member: meMember, isKid, isAdult } = useAuthContext();

  // fallback pro dev – dokud nemáme UI na výběr domácnosti
  const householdId = currentHouseholdId ?? '1';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [overview, setOverview] = useState<TodayOverviewResponse | null>(null);

  // Body za pomoc – lokální cache + základní default
  const [points, setPoints, hydratedPoints] =
    usePersistentState<KidsPoints>('kids_points', {
      viktor: 0,
      aria: 0,
    });

  // Jestli zrovna synchronizujeme něco s backendem (neblokuje UI, jen indikace)
  const [syncingMemberIds, setSyncingMemberIds] = useState<string[]>([]);

  const todayStr = useMemo(
    () => today.toISOString().slice(0, 10),
    [today],
  );

  // Historie bodů per dítě (memberId -> pole eventů)
  const [historyByMember, setHistoryByMember] = useState<
    Record<string, KidPointEventDto[]>
  >({});

  const [historyLoadingFor, setHistoryLoadingFor] = useState<string | null>(null);
  const [historyErrorByMember, setHistoryErrorByMember] = useState<
    Record<string, string | undefined>
  >({});

   async function loadHistoryForMember(memberId: string) {
    // Když už máme historii načtenou, jen přepínáme zobrazení (tady keep it simple – jen reload)
    setHistoryLoadingFor(memberId);
    setHistoryErrorByMember((prev) => ({ ...prev, [memberId]: undefined }));

    try {
      const res = await kidsPointsApi.getHistory(memberId, 5);
      setHistoryByMember((prev) => ({
        ...prev,
        [memberId]: res.events,
      }));
    } catch (e: any) {
      console.error('Chyba při načítání historie bodů:', e);
      setHistoryErrorByMember((prev) => ({
        ...prev,
        [memberId]: 'Nepodařilo se načíst historii bodů.',
      }));
    } finally {
      setHistoryLoadingFor(null);
    }
  }

  // === 1) Načtení dnešního přehledu pro domácnost ==================
  useEffect(() => {
    let isMounted = true;

    async function load() {
      if (!householdId) return;

      setLoading(true);
      setError(null);

      try {
        const data = await restChoreApi.getTodayOverview({
          householdId,
          date: todayStr,
        });

        if (!isMounted) return;
        setOverview(data);
      } catch (e: any) {
        console.error(e);
        if (!isMounted) return;
        setError(e?.message ?? 'Nepodařilo se načíst přehled pro děti.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [householdId, todayStr]);

  // === 2) Vyfiltrování jen dětských členů =========================
  const kidsMembers: TodayMemberOverviewDto[] = useMemo(() => {
    if (!overview) return [];
    return overview.members.filter(
      (m) => m.memberType === 'kid9' || m.memberType === 'kid6',
    );
  }, [overview]);

  // === 2.1) Zjištění, jestli přihlášený user je jedno z dětí ======
  // TODO: až budeš mít víc dětí / jiné jméno, rozšiř mapování.
  const myKidId: KidId | null = useMemo(() => {
    if (!isKid || !meMember) return null;
    const lower = meMember.name.toLowerCase();
    if (lower.includes('viktor')) return 'viktor';
    if (lower.includes('aria')) return 'aria';
    return null;
  }, [isKid, meMember]);

  // === 3) Načtení bodů z backendu (initial sync) ==================
  useEffect(() => {
    let isMounted = true;

    async function loadPoints() {
      if (!householdId) return;

      try {
        const res = await kidsPointsApi.getForHousehold(householdId);
        if (!isMounted) return;

        // Namapujeme backend kids -> náš lokální shape { viktor, aria }
        const next: KidsPoints = { viktor: 0, aria: 0 };

        for (const kid of res.kids) {
          const lower = kid.name.toLowerCase();
          if (lower.includes('viktor')) {
            next.viktor = kid.totalPoints;
          } else if (lower.includes('aria')) {
            next.aria = kid.totalPoints;
          }
          // TODO: až budeš mít více dětí, přidej další mapování.
        }

        setPoints(next);
      } catch (e: any) {
        console.warn('Nepodařilo se načíst body dětí, jedu s lokální cache.', e);
        // necháme lokální cache, nic neděláme
      }
    }

    loadPoints();

    return () => {
      isMounted = false;
    };
  }, [householdId, setPoints]);

  // === 4) Pomocné – zjistit KidId podle membera ===================
  function resolveKidIdForMember(member: TodayMemberOverviewDto): KidId | null {
    const lower = member.memberName.toLowerCase();
    if (lower.includes('viktor')) return 'viktor';
    if (lower.includes('aria')) return 'aria';
    return null;
  }

  // === 5) Práce s body (optimistic + sync na backend) ==============
  async function adjustPointsForMember(
    member: TodayMemberOverviewDto,
    delta: number,
  ) {
    const kidId = resolveKidIdForMember(member);
    if (!kidId) {
      // není to Viktor/Aria – pro jistotu skončíme
      return;
    }

    // 1) Optimistic update lokálně
    setPoints((prev) => {
      const current = prev[kidId];
      let nextVal = current + delta;
      if (nextVal < 0) nextVal = 0;
      return {
        ...prev,
        [kidId]: nextVal,
      };
    });

    // 2) Backend sync – neblokujeme UI, jen si značíme, že synchronizujeme
    setSyncingMemberIds((prev) => [...prev, member.memberId]);

    try {
      const res = await kidsPointsApi.adjust(member.memberId, delta);

      // 3) Backend se může lišit (např. ochrana před zápornými hodnotami)
      setPoints((prev) => {
        // pro jistotu zkopírujeme, kdyby se jméno mapovalo jinak,
        // ale v našem dev setupu zůstává stejné.
        const kId = resolveKidIdForMember(member);
        if (!kId) return prev;

        return {
          ...prev,
          [kId]: res.totalPoints,
        };
      });
    } catch (e) {
      console.error('Chyba při synchronizaci bodů na backend:', e);
      // TODO: případně zobrazit toast/alert "Nepodařilo se uložit body"
      // a možná revertovat optimistic změnu.
    } finally {
      setSyncingMemberIds((prev) =>
        prev.filter((id) => id !== member.memberId),
      );
    }
  }

  // === 6) Stavy načítání / chyb ===================================
  if (!householdId) {
    return (
      <View style={styles.center}>
        <Text style={styles.textMuted}>
          Není vybraná žádná domácnost.
        </Text>
      </View>
    );
  }

  if ((loading || !hydratedPoints) && !overview) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.textMuted}>Načítám přehled pro děti…</Text>
      </View>
    );
  }

  // === 7) UI =======================================================
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Dětská zóna 👧🧒</Text>
        <Text style={styles.subtitle}>
          Tady vidí Viktor a Aria, jakou mají dnes roli a kolik mají bodů
          za pomoc. Body jsou jen "herní měna", kterou můžeš vyměnit za odměny.
        </Text>

        {isKid && meMember && (
          <View style={styles.infoBanner}>
            <Text style={styles.infoBannerText}>
              Ahoj {meMember.name}! Tady vidíš svoje body za pomoc v domácnosti.
              Body ti přidávají rodiče, když plníš úkoly.
            </Text>
          </View>
        )}

        {isAdult && (
          <View style={styles.infoBanner}>
            <Text style={styles.infoBannerText}>
              Jako rodič můžeš dětem přidávat a ubírat body podle toho, jak
              plní úkoly. Body se ukládají na backend, takže se sdílí mezi
              zařízeními. Později přidáme historii a odměny (TODO).
            </Text>
          </View>
        )}

        {error && (
          <Text style={styles.errorText}>{error}</Text>
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
        {kidsMembers.map((member) => {
          const isViktor = member.memberName.toLowerCase().includes('viktor');
          const isAria = member.memberName.toLowerCase().includes('aria');

          const kidId = resolveKidIdForMember(member);

          const memberPoints =
            kidId === 'viktor'
              ? points.viktor
              : kidId === 'aria'
              ? points.aria
              : 0;

          const totalTasks = member.tasks.length;
          const doneTasks = member.tasks.filter((t) => t.completed).length;

          const isMe =
            (myKidId === 'viktor' && isViktor) ||
            (myKidId === 'aria' && isAria);

          const isSyncing = syncingMemberIds.includes(member.memberId);

          return (
            <View
              key={member.memberId}
              style={[
                styles.card,
                isMe && { borderColor: colors.accent, borderWidth: 2 },
              ]}
            >
              <View style={styles.cardHeader}>
                <View
                  style={[
                    styles.avatarCircle,
                    {
                      backgroundColor:
                        member.memberColor || colors.cardSoft,
                    },
                  ]}
                >
                  <Text style={styles.avatarEmoji}>{member.memberEmoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.memberName}>
                    {member.memberName}
                    {isMe ? ' (to jsi ty)' : ''}
                  </Text>
                  <Text style={styles.memberRole}>
                    Dnešní role: {member.roleName} ({member.roleCode})
                  </Text>
                  <Text style={styles.memberTasksSummary}>
                    Splněno úkolů: {doneTasks}/{totalTasks}
                  </Text>
                  {isSyncing && (
                    <Text style={styles.syncText}>
                      Ukládám body…
                    </Text>
                  )}
                </View>
              </View>

              {/* Body za pomoc */}
              <View style={styles.pointsRow}>
                <Text style={styles.pointsLabel}>Body za pomoc:</Text>
                <Text style={styles.pointsValue}>{memberPoints}</Text>
              </View>

                            {isAdult ? (
                // Dospělý – může body přímo spravovat (a uloží se na backend)
                <View style={styles.pointsButtonsRow}>
                  <Pressable
                    style={[styles.pointsButton, styles.pointsButtonMinus]}
                    onPress={() => adjustPointsForMember(member, -1)}
                    disabled={isSyncing}
                  >
                    <Text style={styles.pointsButtonText}>−1</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.pointsButton, styles.pointsButtonPlus]}
                    onPress={() => adjustPointsForMember(member, +1)}
                    disabled={isSyncing}
                  >
                    <Text style={styles.pointsButtonText}>+1</Text>
                  </Pressable>
                </View>
              ) : (
                // Dítě – jen info, bez možnosti klikat +/−
                <View style={{ marginTop: spacing.sm }}>
                  <Text style={styles.infoText}>
                    Body spravují rodiče. Když chceš body přidat, popros je 🙂
                  </Text>
                </View>
              )}

              {/* Historie bodů – jen pro rodiče, ať děti neřeší logy */}
              {isAdult && (
                <View style={{ marginTop: spacing.md }}>
                  <Pressable
                    style={styles.historyButton}
                    onPress={() => loadHistoryForMember(member.memberId)}
                    disabled={historyLoadingFor === member.memberId}
                  >
                    <Text style={styles.historyButtonText}>
                      {historyLoadingFor === member.memberId
                        ? 'Načítám historii…'
                        : 'Zobrazit historii bodů'}
                    </Text>
                  </Pressable>

                  {historyErrorByMember[member.memberId] && (
                    <Text style={styles.errorText}>
                      {historyErrorByMember[member.memberId]}
                    </Text>
                  )}

                  {historyByMember[member.memberId] &&
                    historyByMember[member.memberId].length > 0 && (
                      <View style={styles.historyList}>
                        {historyByMember[member.memberId].map((ev) => {
                          const dateLabel = new Date(
                            ev.createdAt,
                          ).toLocaleString();

                          const sign = ev.delta > 0 ? '+' : '';
                          return (
                            <View key={ev.id} style={styles.historyItem}>
                              <Text style={styles.historyMain}>
                                {dateLabel} — {sign}
                                {ev.delta} bodů (z {ev.beforeTotal} na{' '}
                                {ev.afterTotal})
                              </Text>
                              <Text style={styles.historyMeta}>
                                {ev.changedBy
                                  ? `Změnil: ${ev.changedBy}`
                                  : 'Změna systému / neznámý uživatel'}
                              </Text>
                            </View>
                          );
                        })}
                      </View>
                    )}
                </View>
              )}

              {/* TODO: sem se dá později přidat seznam dětských úkolů pro přehled */}
            </View>
          );
        })}

        {kidsMembers.length === 0 && (
          <Text style={styles.textMuted}>
            Pro dnešek tu nejsou žádní dětské členové s úkoly.
            {/* TODO: Až bude UI pro správu členů, dávat sem odkaz typu "Přidat dítě". */}
          </Text>
        )}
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
  infoBanner: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.cardSoft,
  },
  infoBannerText: {
    color: colors.text,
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
  } as any,
  memberTasksSummary: {
    color: colors.textMuted,
    ...typography.small,
    marginTop: 2,
  },
  syncText: {
    color: colors.textMuted,
    ...typography.small,
    marginTop: spacing.xs,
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
  infoText: {
    color: colors.textMuted,
    ...typography.small,
  },
  historyButton: {
    marginTop: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cardSoft,
  },
  historyButtonText: {
    color: colors.text,
    ...typography.small,
    fontWeight: '500',
  },
  historyList: {
    marginTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  historyItem: {
    marginBottom: spacing.xs,
  },
  historyMain: {
    color: colors.text,
    ...typography.small,
  },
  historyMeta: {
    color: colors.textMuted,
    ...typography.small,
  },
});