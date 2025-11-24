import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, radius, spacing } from "../constants/theme";

export type PersonId = "vlasta" | "ludva" | "terezka" | "viktor" | "aria";

type Props = {
  id: PersonId;
  name: string;
  selected?: boolean;
  onPress?: () => void;
};

const personColor = (id: PersonId) => colors.person[id];

export const PersonChip: React.FC<Props> = ({ id, name, selected, onPress }) => {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          borderColor: personColor(id),
          backgroundColor: selected ? personColor(id) : "transparent",
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Text style={[styles.text, selected && styles.textSelected]}>{name}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  text: {
    color: colors.text,
    fontWeight: "600",
  },
  textSelected: {
    color: "#020617",
  },
});