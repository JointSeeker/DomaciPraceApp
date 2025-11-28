import React, { useMemo, useState } from 'react';
import {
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
import { getAnimalTasksForDay } from '../../services/choreService';

type CompletionState = {
  [taskId: string]: boolean;
};

// alias pro "all" + konkrétní kategorie
type CategoryFilter = AnimalCategory | 'all';

const CATEGORY_LABELS: Record<AnimalCategory, string> = {
  hens: 'Slepice',
  rabbits: 'Králíci',
  dog: 'Pes',
  cats: 'Kočky',
  wood: 'Dřevo do kotelny',
};

const CATEGORY_EMOJI: Record<CategoryFilter, string> = {
  all: '⭐',
  hens: '🐔',
  rabbits: '🐇',
  dog: '🐕',
  cats: '🐈',
  wood: '🪵',
};

export default function AnimalsScreen() {
  const [today] = useState(() => new Date());
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('all');
  const [completion, setCompletion] = useState<CompletionState>({});

  const tasks = useMemo(() => {
    const allTasks = getAnimalTasksForDay(today);
    if (selectedCategory === 'all') return allTasks;
    return allTasks.filter((t) => t.category === selectedCategory);
  }, [selectedCategory, today]);

  function toggleTask(taskId: string) {
    setCompletion((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
    // 🔌 Tady bude později online sync
  }

  const doneCount = tasks.filter((t) => completion[t.id]).length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Zvířata & dřevo 🐔🐕🪵</Text>
        <Text style={styles.subtitle}>
          Úkoly kolem zvířátek a dřeva – některé jsou vhodné pro děti,
          jiné spíš pro dospělé.
        </Text>
      </View>

      {/* Kategorie */}
    <View style={{ paddingHorizontal: spacing.lg }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={{ paddingVertical: spacing.sm }}
      >
        {(['all', 'hens', 'rabbits', 'dog', 'cats', 'wood'] as CategoryFilter[]).map(
        (cat) => (
          <Chip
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

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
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
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

        {tasks.length === 0 && (
          <Text style={styles.textMuted}>
            Pro vybranou kategorii tu dnes nejsou žádné úkoly.
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

function Chip({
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

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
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

    // Card styles (karta úkolu)
    card: {
        backgroundColor: colors.card,
        borderRadius: radius.lg,
        padding: spacing.md,
        marginBottom: spacing.md,
        borderWidth: 1,
        borderColor: colors.border,
        // layout & elevation for nicer "card" feel
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 72,
        // iOS shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.06,
        shadowRadius: 10,
        // Android elevation
        elevation: 2,
    },
    // stav dokončeného úkolu
    cardDone: {
        opacity: 0.85,
        backgroundColor: colors.cardSoft,
        borderColor: colors.accentSoft,
        // viditelný akcent vlevo pro dokončené
        borderLeftWidth: 6,
        borderLeftColor: colors.accent,
    },

    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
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
        marginTop: spacing.sm,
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