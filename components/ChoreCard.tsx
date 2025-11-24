import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "../constants/theme";

type Props = {
  title: string;
  description?: string;
  emoji?: string;
  done?: boolean;
  disabled?: boolean;
  onToggle?: () => void;
};

export const ChoreCard: React.FC<Props> = ({
  title,
  description,
  emoji,
  done,
  disabled,
  onToggle,
}) => {
  return (
    <Pressable
      onPress={disabled ? undefined : onToggle}
      style={({ pressed }) => [
        styles.container,
        done && styles.done,
        disabled && styles.disabled,
        pressed && !disabled && { opacity: 0.8 },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.iconBox}>
          {emoji ? (
            <Text style={styles.emoji}>{emoji}</Text>
          ) : (
            <Ionicons
              name={done ? "checkmark-circle" : "ellipse-outline"}
              size={24}
              color={done ? colors.accent : colors.textMuted}
            />
          )}
        </View>
        <View style={styles.textBox}>
          <Text style={styles.title}>{title}</Text>
          {description ? (
            <Text style={styles.description}>{description}</Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconBox: {
    width: 40,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  emoji: {
    fontSize: 24,
  },
  textBox: {
    flex: 1,
  },
  title: {
    ...typography.body,
    color: colors.text,
    fontWeight: "600",
  },
  description: {
    ...typography.small,
    color: colors.textMuted,
    marginTop: 2,
  },
  done: {
    borderColor: colors.accent,
    backgroundColor: colors.cardSoft,
  },
  disabled: {
    opacity: 0.4,
  },
});