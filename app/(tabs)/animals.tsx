//
// Zvířata & dřevo – úkoly kolem slepic, psa, dřeva atd.
// Zatím:
//  - zdroj úkolů = constants/theme.ts (přes choreService.getAnimalTasksForDay)
//  - stav splnění = lokálně v AsyncStorage (per domácnost + per den)
//
// TODO nápady do budoucna:
// - Ukládat splnění i na backend -> rodiče uvidí historii, kdo se staral.
// - Navázat konkrétní úkoly na členy domácnosti (např. role "Zvířata").
// - Přidat frekvenci úkolu (denně / 2× denně / jen víkend).
// - Přidat možnost přidat vlastní zvířata / kategorie z UI.

import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  AnimalCategory,
  colors,
  radius,
  spacing,
  typography,
} from '../../constants/theme';

import { useAppContext } from '../../context/AppContext';
import { usePersistentState } from '../../hooks/usePersistentState';
import { getAnimalTasksForDay } from '../../services/choreService';

// Stav splnění: taskId -> boolean
type CompletionState = {
  [taskId: string]: boolean;
};

// Kategorie v UI: "all" + konkrétní AnimalCategory
type CategoryFilter = AnimalCategory | 'all';

// Hezčí popisky kategorií
const CATEGORY_LABELS: Record<AnimalCategory, string> = {
  hens: 'Slepice',
  rabbits: 'Králíci',
  dog: 'Pes',
  cats: 'Kočky',
  wood: 'Dřevo do kotelny',
};

// Emoji pro chipy (včetně "all")
const CATEGORY_EMOJI: Record<CategoryFilter, string> = {
  all: '⭐',
  hens: '🐔',
  rabbits: '🐇',
  dog: '🐕',
  cats: '🐈',
  wood: '🪵',
};

export default function AnimalsScreen() {
  const { today, currentHouseholdId } = useAppContext();

  // fallback pro dev – dokud nemáme UI na výběr domácnosti
  const householdId = currentHouseholdId ?? '1';

  const todayStr = useMemo(
    () => today.toISOString().slice(0, 10), // YYYY-MM-DD
    [today],
  );

  // Klíč do AsyncStorage: per domácnost + per den
  const storageKey = useMemo(
    () => `animals_completed_${householdId}_${todayStr}`,
    [householdId, todayStr],
  );

  // Lokální stav splnění + jeho "hydrace" z AsyncStorage
  const [completion, setCompletion, hydrated] =
    usePersistentState<CompletionState>(storageKey, {});

  const [selectedCategory, setSelectedCategory] =
    React.useState<CategoryFilter>('all');

  // Úkoly pro dnešek (zatím čistě z konstant)
  const tasks = useMemo(() => {
    const allTasks = getAnimalTasksForDay(today);

    if (selectedCategory === 'all') return allTasks;
    return allTasks.filter((t) => t.category === selectedCategory);
  }, [selectedCategory, today]);

  // Toggle úkolu – zatím jen lokální stav
  const toggleTask = (taskId: string) => {
    setCompletion((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));

    // TODO: až bude backend pro zvířecí úkoly:
    //  - posílat POST na /animal-tasks/completions
    //  - ukládat, KDO úkol splnil (memberId / userId)
  };

  const doneCount = tasks.filter((t) => completion[t.id]).length;

  if (!hydrated) {
    // Než se načte stav z AsyncStorage
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.textMuted}>
          Načítám dnešní stav zvířat a dřeva…
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Zvířata & dřevo 🐔🐕🪵</Text>
        <Text style={styles.subtitle}>
          Úkoly kolem zvířátek a dřeva – některé jsou vhodné pro děti,
          jiné spíš pro dospělé. Splnění se ukládá pro dnešek a tuto domácnost.
        </Text>
      </View>

      {/* Kategorie – horizontální chipy */}
      <View style={styles.chipsWrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chipsContent}
      >
        {(['all', 'hens', 'rabbits', 'dog', 'cats', 'wood'] as CategoryFilter[]).map(
          (cat) => (
            <CategoryChip
              key={cat}
              label={cat === 'all' ? 'Vše' : CATEGORY_LABELS[cat as AnimalCategory]}
              emoji={CATEGORY_EMOJI[cat]}
              active={selectedCategory === cat}
              onPress={() => setSelectedCategory(cat)}
            />
          ),
        )}
      </ScrollView>
      </View>

      {/* Tělo – seznam úkolů */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
        {/* Status dne – kolik úkolů je hotovo */}
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Dnes splněno</Text>
          <View
            style={[
              styles.statusPill,
              doneCount === tasks.length && tasks.length > 0 && styles.statusPillDone,
            ]}
          >
            <Text style={styles.statusText}>
              {doneCount}/{tasks.length}
            </Text>
          </View>
        </View>

        {/* Úkoly */}
        {tasks.map((task) => {
          const done = !!completion[task.id];

          return (
            <TouchableOpacity
              key={task.id}
              style={[styles.card, done && styles.cardDone]}
              onPress={() => toggleTask(task.id)}
              activeOpacity={0.8}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.emoji}>{task.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.taskTitle}>{task.title}</Text>
                  <Text style={styles.taskDesc}>{task.description}</Text>
                  {/* TODO: můžeš tu zobrazit i info "vhodné pro děti" / "jen dospělý" pokud to máš v AnimalTask */}
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

        {tasks.length === 0 && (
          <Text style={styles.textMuted}>
            Pro vybranou kategorii tu dnes nejsou žádné úkoly.
            {/* TODO: až bude editor zvířecích úkolů, nabídnout tlačítko "Přidat úkol". */}
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

// === Pomocná komponenta: Chip pro kategorie =======================

function CategoryChip({
  label,
  emoji,
  active,
  onPress,
}: {
  label: string;
  emoji: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.chip,
        active && styles.chipActive,
      ]}
      activeOpacity={0.8}
    >
      <Text style={styles.chipEmoji}>{emoji}</Text>
      <Text style={styles.chipLabel}>{label}</Text>
    </TouchableOpacity>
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
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.sm,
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
  chipsScroll: {
    paddingVertical: spacing.sm,
  },
  chipsWrapper: {
    height: 46,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md, // oddělí od obsahu dole
  },
  chipsContent: {
    alignItems: 'center', // chipy budou vertikálně uprostřed
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
    backgroundColor: colors.cardSoft,
  },
  chipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  chipEmoji: {
    marginRight: spacing.xs,
  },
  chipLabel: {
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
  cardDone: {
    opacity: 0.75,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  taskTitle: {
    color: colors.text,
    ...typography.body,
    fontWeight: '600',
  },
  taskDesc: {
    color: colors.textMuted,
    ...typography.small,
    marginTop: 2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  statusLabel: {
    color: colors.text,
    ...typography.body,
    flex: 1,
  },
  statusPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    backgroundColor: colors.cardSoft,
  },
  statusPillDone: {
    backgroundColor: colors.accentSoft,
  },
  statusText: {
    color: colors.text,
    ...typography.small,
  },
  textMuted: {
    color: colors.textMuted,
    ...typography.body,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});