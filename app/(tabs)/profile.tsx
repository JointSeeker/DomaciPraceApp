import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { PersonChip, PersonId } from "../../components/PersonChip";
import { colors, radius, spacing, typography } from "../../constants/theme";

const PEOPLE: { id: PersonId; name: string; role: string }[] = [
  { id: "vlasta", name: "Vlasta", role: "dospělý" },
  { id: "ludva", name: "Ludva", role: "dospělý (správce)" },
  { id: "terezka", name: "Terezka", role: "dospělý" },
  { id: "viktor", name: "Viktor", role: "dítě (9 let)" },
  { id: "aria", name: "Aria", role: "dítě (6 let)" },
];

export default function ProfileScreen() {
  const [active, setActive] = useState<PersonId>("ludva");

  const current = PEOPLE.find((p) => p.id === active)!;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Profil</Text>
      <Text style={styles.subtitle}>
        Tady si můžeš přepnout, kdo aplikaci právě používá. Později sem můžeme
        přidat PIN pro děti a speciální nastavení pro tebe.
      </Text>

      <Text style={styles.sectionTitle}>Kdo jsi?</Text>
      <View style={styles.personRow}>
        {PEOPLE.map((p) => (
          <PersonChip
            key={p.id}
            id={p.id}
            name={p.name}
            selected={p.id === active}
            onPress={() => setActive(p.id)}
          />
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{current.name}</Text>
        <Text style={styles.cardRole}>{current.role}</Text>
        {current.id === "ludva" ? (
          <Text style={styles.cardText}>
            Jsi **správce** domácí aplikace: můžeš nastavovat, které úkoly kdo
            má, jak se střídají týdny, a co je „odměna za body“. Ty budeš
            později jediný, kdo uvidí admin nastavení.
          </Text>
        ) : (
          <Text style={styles.cardText}>
            Tohle je jen přehled – úkoly a body pro tebe najdeš v záložce
            „Přehled“ a případně v sekci „Děti“.
          </Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Další kroky (do budoucna)</Text>
        <Text style={styles.cardText}>
          • Ukládání aktivního uživatele do telefonu (AsyncStorage)
          {"\n"}• Admin obrazovka jen pro Ludvu
          {"\n"}• Vlastní text odměn za body
          {"\n"}• Možnost skrýt „dospělé“ taby pro děti
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  title: { ...typography.title, color: colors.text, marginBottom: spacing.sm },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.subtitle,
    color: colors.text,
    marginBottom: spacing.sm,
    marginTop: spacing.lg,
  },
  personRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  cardTitle: {
    ...typography.subtitle,
    color: colors.text,
    marginBottom: 4,
  },
  cardRole: {
    ...typography.small,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  cardText: {
    ...typography.body,
    color: colors.text,
  },
});