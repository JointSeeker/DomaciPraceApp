//
// Nastavení + správa domácnosti.
// Teď už:
//  - načítá detail domácnosti z backendu (GET /households/{id})
//  - umožňuje přejmenovat domácnost (PATCH /households/{id})
//  - umožňuje vygenerovat nový invite kód (POST /households/{id}/invite)
//  - umožňuje přidat nového člena domácnosti (POST /households/{id}/members)
//  - umí odhlásit uživatele
//  - umožňuje nastavit konfigurovatelné odměny za levely pro dětskou gamifikaci
//
// TODO nápady:
//  - přidat možnost smazat člena nebo ho označit jako neaktivního
//  - napojit HouseholdMember.userId na konkrétní login (link user <-> member)
//  - přidat "role v appce" (admin vs. dítě s omezeným nastavením)
//  - přidat možnost smazat odměnu (nejen přepisovat)
//

import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { colors, radius, spacing, typography } from '../../constants/theme';
import { useAppContext } from '../../context/AppContext';
import { useAuthContext } from '../../context/AuthContext';
import {
    householdApi,
    HouseholdDetailDto,
    HouseholdMemberDto,
} from '../../services/householdApi';
import {
    HouseholdRewardDto,
    rewardsApi,
} from '../../services/rewardsApi'; // NOVĚ: API pro odměny

type MemberType = 'adult' | 'kid9' | 'kid6';

export default function SettingsScreen() {
  const { user, logout, member, isKid, isAdult } = useAuthContext();
  const { currentHouseholdId } = useAppContext();

  const [household, setHousehold] = useState<HouseholdDetailDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // === Přejmenování domácnosti =====================================
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState('');
  const [savingRename, setSavingRename] = useState(false);

  // === Invite kód – regenerace =====================================
  const [regeneratingInvite, setRegeneratingInvite] = useState(false);

  // === Přidání člena domácnosti ====================================
  const [addingMember, setAddingMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberType, setNewMemberType] = useState<MemberType>('kid9');
  const [savingMember, setSavingMember] = useState(false);
  const [memberError, setMemberError] = useState<string | null>(null);

  // === Odměny (gamifikace) =========================================
  //
  // Rodič si může nadefinovat, jaká odměna patří ke kterému levelu.
  // - `rewards` drží všechny odměny pro danou domácnost.
  // - `editingReward` řídí, jestli je otevřený editor.
  // - `editLevel` + `editText` = aktuálně editovaný level + text.
  // - `rewardError` = případná chyba při ukládání.
  //
  const [rewards, setRewards] = useState<HouseholdRewardDto[]>([]);
  const [rewardsLoading, setRewardsLoading] = useState(false);

  const [editingReward, setEditingReward] = useState(false);
  const [editLevel, setEditLevel] = useState<string>('1');
  const [editText, setEditText] = useState('');
  const [rewardError, setRewardError] = useState<string | null>(null);

  // === Načtení detailu domácnosti ==================================
  useEffect(() => {
    let isMounted = true;

    async function load() {
      if (!currentHouseholdId) {
        setHousehold(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const data = await householdApi.getHouseholdDetail(currentHouseholdId);
        if (!isMounted) return;
        setHousehold(data);
      } catch (e: any) {
        console.error(e);
        if (!isMounted) return;
        setError('Nepodařilo se načíst informace o domácnosti.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [currentHouseholdId]);

  // === Načtení odměn (jen pokud je domácnost + dospělý) =============
  useEffect(() => {
    if (!household?.id || !isAdult) return;

    const householdId = household.id;

    let isMounted = true;

    async function loadRewards() {
      try {
        setRewardsLoading(true);
        const res = await rewardsApi.getRewards(householdId);
        if (!isMounted) return;
        // Odměny se vrací jako pole { id, level, rewardText }
        setRewards(res.rewards.sort((a, b) => a.level - b.level));
      } catch (e) {
        console.error('Nepodařilo se načíst odměny domácnosti:', e);
        // Tady není kritická chyba – UI může běžet dál.
      } finally {
        if (isMounted) setRewardsLoading(false);
      }
    }

    loadRewards();

    return () => {
      isMounted = false;
    };
  }, [household?.id, isAdult]);

  // === Rename domácnosti ===========================================

  const handleStartRename = () => {
    if (!household) return;
    setNewName(household.name);
    setRenaming(true);
  };

  const handleCancelRename = () => {
    setRenaming(false);
    setNewName('');
  };

  const handleSaveRename = async () => {
    if (!household || !currentHouseholdId) return;
    if (!newName.trim()) return;

    setSavingRename(true);
    setError(null);

    try {
      const updated = await householdApi.renameHousehold(
        currentHouseholdId,
        newName.trim(),
      );
      setHousehold(updated);
      setRenaming(false);
    } catch (e: any) {
      console.error(e);
      setError('Nepodařilo se přejmenovat domácnost.');
    } finally {
      setSavingRename(false);
    }
  };

  // === Invite kód ===================================================

  const handleRegenerateInvite = async () => {
    if (!household || !currentHouseholdId) return;

    setRegeneratingInvite(true);
    setError(null);

    try {
      const res = await householdApi.regenerateInviteCode(
        currentHouseholdId,
      );
      setHousehold({
        ...household,
        inviteCode: res.inviteCode,
      });
    } catch (e: any) {
      console.error(e);
      setError('Nepodařilo se vygenerovat nový invite kód.');
    } finally {
      setRegeneratingInvite(false);
    }
  };

  // === Přidání člena ===============================================

  const handleStartAddMember = () => {
    setAddingMember(true);
    setNewMemberName('');
    setNewMemberType('kid9');
    setMemberError(null);
  };

  const handleCancelAddMember = () => {
    setAddingMember(false);
    setNewMemberName('');
    setMemberError(null);
  };

  const handleSaveMember = async () => {
    if (!household || !currentHouseholdId) return;
    if (!newMemberName.trim()) {
      setMemberError('Jméno člena je povinné.');
      return;
    }

    setSavingMember(true);
    setMemberError(null);

    try {
      const newMember: HouseholdMemberDto =
        await householdApi.addMember(currentHouseholdId, {
          name: newMemberName.trim(),
          type: newMemberType,
        });

      setHousehold({
        ...household,
        members: [...household.members, newMember],
      });

      setAddingMember(false);
      setNewMemberName('');
    } catch (e: any) {
      console.error(e);
      setMemberError(
        'Nepodařilo se přidat člena. Zkontroluj backend log.',
      );
    } finally {
      setSavingMember(false);
    }
  };

  // === Odměny – editor =============================================

  // Začít editovat odměnu:
  //  - když `level` je null => přidáváme novou odměnu (default level 1)
  //  - jinak editujeme existující odměnu pro level.
  const startEditingReward = (level: number | null, text: string) => {
    setEditLevel(level ? String(level) : '1');
    setEditText(text);
    setRewardError(null);
    setEditingReward(true);
  };

  const handleCancelEditReward = () => {
    setEditingReward(false);
    setRewardError(null);
  };

  const handleSaveReward = async () => {
    if (!household?.id) return;

    const trimmedText = editText.trim();
    if (!trimmedText) {
      setRewardError('Text odměny je povinný.');
      return;
    }

    const levelNum = parseInt(editLevel, 10);
    if (!Number.isFinite(levelNum) || levelNum < 1) {
      setRewardError('Level musí být číslo větší nebo rovno 1.');
      return;
    }

    try {
      setRewardError(null);
      const saved = await rewardsApi.saveReward(
        household.id,
        levelNum,
        trimmedText,
      );

      // Upravíme / doplníme odměnu v lokálním stavu.
      setRewards((prev) => {
        const exists = prev.some((r) => r.level === saved.level);
        if (exists) {
          return prev
            .map((r) => (r.level === saved.level ? saved : r))
            .sort((a, b) => a.level - b.level);
        }
        return [...prev, saved].sort((a, b) => a.level - b.level);
      });

      setEditingReward(false);
    } catch (e: any) {
      console.error('Nepodařilo se uložit odměnu:', e);
      setRewardError(
        e?.message ?? 'Nepodařilo se uložit odměnu. Zkus to prosím znovu.',
      );
    }
  };

  // === Logout =======================================================

  const handleLogout = async () => {
    await logout();
    // Auth routing (AuthLayout) tě po logoutu pošle na login.
  };

  // === Načítání bez dat =============================================

  if (loading && !household) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.textMuted}>
          Načítám informace o domácnosti…
        </Text>
      </View>
    );
  }

  // === UI ===========================================================

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        padding: spacing.lg,
        paddingBottom: spacing.xl,
      }}
    >
      {/* Uživatelský blok */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Přihlášený uživatel</Text>
        {user ? (
          <>
            <Text style={styles.label}>Jméno</Text>
            <Text style={styles.value}>{user.name}</Text>

            <Text style={styles.label}>E-mail</Text>
            <Text style={styles.value}>{user.email}</Text>

            {member && (
              <>
                <Text style={styles.label}>V domácnosti jsi jako</Text>
                <Text style={styles.value}>
                  {member.name}{' '}
                  {member.isKid ? '(dítě)' : '(dospělý)'}
                </Text>
              </>
            )}
          </>
        ) : (
          <Text style={styles.textMuted}>
            Uživatel není načtený (to by se nemělo stát, pokud jsi
            přihlášený).
          </Text>
        )}
      </View>

      {/* Blok domácnosti */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Domácnost</Text>

        {error && <Text style={styles.error}>{error}</Text>}

        {household ? (
          <>
            <Text style={styles.label}>Název domácnosti</Text>

            {isAdult ? (
              // ==== Dospělý – může přejmenovávat ==========================
              renaming ? (
                <View style={styles.row}>
                  <TextInput
                    style={styles.input}
                    value={newName}
                    onChangeText={setNewName}
                    placeholder="Název domácnosti"
                    placeholderTextColor={colors.textMuted}
                  />
                  <TouchableOpacity
                    style={[
                      styles.smallButton,
                      { marginLeft: spacing.xs },
                    ]}
                    onPress={handleSaveRename}
                    disabled={savingRename}
                  >
                    {savingRename ? (
                      <ActivityIndicator
                        size="small"
                        color={colors.text}
                      />
                    ) : (
                      <Text style={styles.smallButtonText}>Uložit</Text>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.smallButtonGhost,
                      { marginLeft: spacing.xs },
                    ]}
                    onPress={handleCancelRename}
                    disabled={savingRename}
                  >
                    <Text style={styles.smallButtonText}>Zrušit</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  <Text style={styles.value}>{household.name}</Text>
                  <TouchableOpacity
                    style={styles.linkButton}
                    onPress={handleStartRename}
                  >
                    <Text style={styles.linkButtonText}>
                      Přejmenovat domácnost
                    </Text>
                  </TouchableOpacity>
                </>
              )
            ) : (
              // ==== Dítě – jen read-only ================================
              <>
                <Text style={styles.value}>{household.name}</Text>
                <Text style={styles.textMuted}>
                  Název domácnosti můžou měnit jen rodiče.
                </Text>
              </>
            )}

            <Text
              style={[styles.label, { marginTop: spacing.md }]}
            >
              Invite kód
            </Text>

            {isAdult ? (
              <>
                <Text style={styles.value}>{household.inviteCode}</Text>

                <TouchableOpacity
                  style={styles.linkButton}
                  onPress={handleRegenerateInvite}
                  disabled={regeneratingInvite}
                >
                  {regeneratingInvite ? (
                    <Text style={styles.linkButtonText}>
                      Generuji nový kód…
                    </Text>
                  ) : (
                    <Text style={styles.linkButtonText}>
                      Vygenerovat nový invite kód
                    </Text>
                  )}
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.value}>{household.inviteCode}</Text>
                <Text style={styles.textMuted}>
                  Invite kód slouží pro přizvání dalších členů. V
                  případě potřeby popros rodiče.
                </Text>
              </>
            )}
          </>
        ) : (
          <Text style={styles.textMuted}>
            Domácnost není vybraná. To by se nemělo stát, pokud jsi
            prošel loginem – AuthContext by měl nastavit aktuální
            domácnost.
          </Text>
        )}
      </View>

      {/* Členové domácnosti */}
      {household && (
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Členové domácnosti</Text>
          </View>

          {household.members.length === 0 && (
            <Text style={styles.textMuted}>
              Zatím tu nejsou žádní členové. Mrkni na seeder v backendu
              😊
            </Text>
          )}

          {household.members.map((m) => {
            const isKidMember =
              m.type === 'kid9' || m.type === 'kid6';
            const isMe = member && member.id === m.id;

            return (
              <View key={m.id} style={styles.memberRow}>
                <View
                  style={[
                    styles.memberAvatar,
                    {
                      backgroundColor:
                        m.color || colors.cardSoft,
                    },
                    isMe && {
                      borderWidth: 2,
                      borderColor: colors.accent,
                    },
                  ]}
                >
                  <Text style={styles.memberEmoji}>
                    {m.emoji || (isKidMember ? '🧒' : '🧑')}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.memberName}>
                    {m.name}
                    {isMe ? ' (to jsi ty)' : ''}
                  </Text>
                  <Text style={styles.memberMeta}>
                    {isKidMember ? 'dítě' : 'dospělý'}
                    {m.userId
                      ? ' • má svůj účet'
                      : ' • bez účtu'}
                  </Text>
                </View>
              </View>
            );
          })}

          {/* Přidání člena – inline formulář */}
          <View style={{ marginTop: spacing.md }}>
            {isAdult ? (
              // ===== Dospělý – může přidávat členy ========================
              addingMember ? (
                <>
                  <Text style={styles.label}>
                    Jméno nového člena
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={newMemberName}
                    onChangeText={setNewMemberName}
                    placeholder="Jméno"
                    placeholderTextColor={colors.textMuted}
                  />

                  <Text
                    style={[
                      styles.label,
                      { marginTop: spacing.sm },
                    ]}
                  >
                    Typ člena
                  </Text>
                  <View style={styles.typeRow}>
                    {(
                      ['adult', 'kid9', 'kid6'] as MemberType[]
                    ).map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.typeChip,
                          newMemberType === type &&
                            styles.typeChipActive,
                        ]}
                        onPress={() => setNewMemberType(type)}
                      >
                        <Text style={styles.typeChipText}>
                          {type === 'adult'
                            ? 'Dospělý'
                            : type === 'kid9'
                            ? 'Dítě (9+)'
                            : 'Dítě (mladší)'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {memberError && (
                    <Text style={styles.error}>{memberError}</Text>
                  )}

                  <View
                    style={[
                      styles.row,
                      { marginTop: spacing.sm },
                    ]}
                  >
                    <TouchableOpacity
                      style={[styles.smallButton, { flex: 1 }]}
                      onPress={handleSaveMember}
                      disabled={savingMember}
                    >
                      {savingMember ? (
                        <ActivityIndicator
                          size="small"
                          color={colors.text}
                        />
                      ) : (
                        <Text style={styles.smallButtonText}>
                          Uložit člena
                        </Text>
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.smallButtonGhost,
                        { marginLeft: spacing.sm },
                      ]}
                      onPress={handleCancelAddMember}
                      disabled={savingMember}
                    >
                      <Text style={styles.smallButtonText}>
                        Zrušit
                      </Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <TouchableOpacity onPress={handleStartAddMember}>
                  <Text style={styles.linkButtonText}>
                    + Přidat člena domácnosti
                  </Text>
                </TouchableOpacity>
              )
            ) : (
              // ===== Dítě – jen info ======================================
              <Text style={styles.textMuted}>
                Členy domácnosti můžou přidávat jen rodiče.
              </Text>
            )}
          </View>
        </View>
      )}

      {/* Odměny pro děti (gamifikace) – pouze pro dospělé */}
      {household && isAdult && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Odměny pro děti (gamifikace)
          </Text>
          <Text style={styles.label}>
            Tady si můžeš nastavit, jaká odměna patří ke kterému levelu.
            Tyto odměny se pak zobrazí v hlavním dashboardu a v dětské
            zóně.
          </Text>

          {rewardsLoading ? (
            <View style={{ marginTop: spacing.sm }}>
              <ActivityIndicator
                size="small"
                color={colors.accent}
              />
              <Text style={styles.textMuted}>
                Načítám odměny…
              </Text>
            </View>
          ) : (
            <>
              {rewards.length === 0 && (
                <Text
                  style={[
                    styles.textMuted,
                    { marginTop: spacing.sm },
                  ]}
                >
                  Zatím tu nejsou žádné odměny. Přidej první – třeba
                  pro level 1.
                </Text>
              )}

              {rewards.map((rw) => (
                <View key={rw.level} style={styles.rewardRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rewardLevel}>
                      Level {rw.level}
                    </Text>
                    <Text style={styles.rewardText}>
                      {rw.rewardText}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.rewardEditButton}
                    onPress={() =>
                      startEditingReward(rw.level, rw.rewardText)
                    }
                  >
                    <Text style={styles.rewardEditButtonText}>
                      Upravit
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
            </>
          )}

          <TouchableOpacity
            style={styles.rewardAddButton}
            onPress={() => startEditingReward(null, '')}
          >
            <Text style={styles.rewardAddButtonText}>
              + Přidat / upravit odměnu
            </Text>
          </TouchableOpacity>

          {editingReward && (
            <View style={styles.rewardEditor}>
              <Text style={styles.rewardEditorLabel}>Level</Text>
              <TextInput
                style={styles.rewardInput}
                value={editLevel}
                onChangeText={setEditLevel}
                keyboardType="number-pad"
                placeholder="např. 1"
                placeholderTextColor={colors.textMuted}
              />

              <Text
                style={[
                  styles.rewardEditorLabel,
                  { marginTop: spacing.sm },
                ]}
              >
                Text odměny
              </Text>
              <TextInput
                style={styles.rewardInput}
                value={editText}
                onChangeText={setEditText}
                placeholder="např. Vybrat film, malá dobrůtka…"
                placeholderTextColor={colors.textMuted}
              />

              {rewardError && (
                <Text style={styles.error}>{rewardError}</Text>
              )}

              <View
                style={[
                  styles.row,
                  { marginTop: spacing.sm },
                ]}
              >
                <TouchableOpacity
                  style={[styles.smallButton, { flex: 1 }]}
                  onPress={handleSaveReward}
                >
                  <Text style={styles.smallButtonText}>Uložit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.smallButtonGhost,
                    { marginLeft: spacing.sm },
                  ]}
                  onPress={handleCancelEditReward}
                >
                  <Text style={styles.smallButtonText}>Zrušit</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      )}

      {/* Odhlášení */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Účet</Text>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutText}>Odhlásit se</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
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
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: {
    color: colors.text,
    ...typography.body,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  label: {
    color: colors.textMuted,
    ...typography.small,
    marginTop: spacing.xs,
  },
  value: {
    color: colors.text,
    ...typography.body,
  },
  textMuted: {
    color: colors.textMuted,
    ...typography.body,
  },
  error: {
    color: '#fca5a5',
    ...typography.small,
    marginTop: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  linkButton: {
    marginTop: spacing.xs,
  },
  linkButtonText: {
    color: colors.accent,
    ...typography.small,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  memberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  memberEmoji: {
    fontSize: 22,
  },
  memberName: {
    color: colors.text,
    ...typography.body,
  },
  memberMeta: {
    color: colors.textMuted,
    ...typography.small,
  },
  logoutButton: {
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
  },
  logoutText: {
    color: colors.text,
    ...typography.body,
    fontWeight: '600',
  },
  input: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
    ...typography.body,
  },
  smallButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallButtonGhost: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallButtonText: {
    color: colors.text,
    ...typography.small,
    fontWeight: '500',
  },
  typeRow: {
    flexDirection: 'row',
    marginTop: spacing.xs,
  },
  typeChip: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginRight: spacing.xs,
  },
  typeChipActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  typeChipText: {
    color: colors.text,
    ...typography.small,
  },

  // === Styly pro odměny ============================================
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: spacing.sm,
  },
  rewardLevel: {
    color: colors.text,
    ...typography.small,
    fontWeight: '600',
  },
  rewardText: {
    color: colors.textMuted,
    ...typography.small,
    marginTop: spacing.xs,
  },
  rewardEditButton: {
    marginLeft: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rewardEditButtonText: {
    color: colors.text,
    ...typography.small,
  },
  rewardAddButton: {
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rewardAddButtonText: {
    color: colors.accent,
    ...typography.small,
    fontWeight: '600',
  },
  rewardEditor: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  rewardEditorLabel: {
    color: colors.textMuted,
    ...typography.small,
  },
  rewardInput: {
    marginTop: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
    ...typography.body,
  },
});