import React, { useMemo, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import {
    ANIMAL_TASKS,
    AnimalCategory,
    colors,
    radius,
    spacing,
    typography,
} from '../../constants/theme';

type CompletionState = {
  [taskId: string]: boolean;
};

// přidáme alias, ať se nám dobře typuje "all" + kategorie
type CategoryFilter = AnimalCategory | 'all';

const CATEGORY_LABELS: Record<AnimalCategory, string> = {
  hens: 'Slepice',
  rabbits: 'Králíci',
  dog: 'Pes',
  cats: 'Kočky',
  wood: 'Dřevo do kotelny',
};

// nové – emoji pro chipy
const CATEGORY_EMOJI: Record<CategoryFilter, string> = {
  all: '⭐',
  hens: '🐔',
  rabbits: '🐇',
  dog: '🐕',
  cats: '🐈',
  wood: '🪵',
};

export default function AnimalsScreen() {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('all');
  const [completion, setCompletion] = useState<CompletionState>({});

  const tasks = useMemo(() => {
    if (selectedCategory === 'all') return ANIMAL_TASKS;
    return ANIMAL_TASKS.filter((t) => t.category === selectedCategory);
  }, [selectedCategory]);

  function toggleTask(taskId: string) {
    setCompletion((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));

    // 🔌 TADY SE POZDĚJI PŘIPOJÍ ONLINE SYNC (API call)
    // např. saveAnimalTaskCompletion({ taskId, done: !prev[taskId], date: today, memberId: ... })
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Zvířata & dřevo</Text>
        <Text style={styles.subtitle}>
          Co je dnes potřeba udělat kolem zvířat a dřeva do kotelny.
        </Text>
      </View>

      {/* Filtr kategorií */}
      <View style={styles.chipsContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        <Chip
          label="Vše"
          emoji={CATEGORY_EMOJI.all}
          active={selectedCategory === 'all'}
          onPress={() => setSelectedCategory('all')}
        />
        {(['hens', 'rabbits', 'dog', 'cats', 'wood'] as AnimalCategory[]).map(
          (cat) => (
            <Chip
              key={cat}
              label={CATEGORY_LABELS[cat]}
              emoji={CATEGORY_EMOJI[cat]}
              active={selectedCategory === cat}
              onPress={() => setSelectedCategory(cat)}
            />
          ),
        )}
      </ScrollView>
        </View> 

      {/* Seznam úkolů */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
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
                  <Text style={styles.taskInfo}>
                    {task.forKids
                      ? 'Zvládnou i děti (pod dohledem, když je to potřeba).'
                      : 'Spíš pro dospělé nebo starší děti.'}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusPill,
                    done ? styles.statusPillDone : styles.statusPillTodo,
                  ]}
                >
                  <Text style={styles.statusText}>
                    {done ? 'Hotovo ✅' : 'Klikni pro hotovo'}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

        {tasks.length === 0 && (
          <Text style={styles.textMuted}>
            V téhle kategorii nejsou žádné úkoly.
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
      style={[styles.chip, active && styles.chipActive]}
      activeOpacity={0.8}
    >
      <View style={styles.chipInner}>
        <Text style={styles.chipEmoji}>{emoji}</Text>
        <Text
          style={active ? styles.chipTextActive : styles.chipText}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {label}
        </Text>
      </View>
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
    paddingBottom: spacing.sm, // trochu menší, ať to není tak vysoké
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
  chipsContainer: {
  paddingHorizontal: spacing.lg,
  paddingTop: spacing.sm,
  paddingBottom: spacing.sm,
},
  chipsRow: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm, // už tak hodně malé, necháme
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
  chipInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chipEmoji: {
    fontSize: 16,
    marginRight: spacing.xs,
  },
  chipText: {
    color: colors.textMuted,
    ...typography.small,
  },
  chipTextActive: {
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
  cardDone: {
    borderColor: colors.accent,
    backgroundColor: colors.cardSoft,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  emoji: {
    fontSize: 28,
    marginRight: spacing.md,
  },
  taskTitle: {
    color: colors.text,
    ...typography.subtitle,
  },
  taskDesc: {
    color: colors.textMuted,
    ...typography.body,
    marginTop: 2,
  },
  taskInfo: {
    color: colors.textMuted,
    ...typography.small,
    marginTop: 4,
  },
  statusPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    marginLeft: spacing.sm,
  },
  statusPillTodo: {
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