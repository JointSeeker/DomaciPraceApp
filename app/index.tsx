// app/index.tsx
import { Link } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const FAMILY = [
  { id: "vlasta", name: "Vlasta", color: "#FF69B4" },
  { id: "ludva", name: "Ludva", color: "#4169E1" },
  { id: "terezka", name: "Terezka", color: "#9370DB" },
  { id: "viktor", name: "Viktor (9)", color: "#32CD32" },
  { id: "aria", name: "Aria (6)", color: "#FFD700" },
];

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Domácí práce 🧹</Text>
      <Text style={styles.subtitle}>Vyber, kdo jsi:</Text>

      <View style={styles.grid}>
        {FAMILY.map((p) => (
          <Link
            key={p.id}
            href={`/profile/${p.id}`}
            asChild
          >
            <TouchableOpacity style={[styles.card, { borderColor: p.color }]}>
              <Text style={styles.name}>{p.name}</Text>
              <Text style={styles.info}>Ukázat dnešní úkoly</Text>
            </TouchableOpacity>
          </Link>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 80,
    paddingHorizontal: 24,
    backgroundColor: "#F6F7FB",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
  },
  grid: {
    gap: 12,
  },
  card: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    backgroundColor: "white",
  },
  name: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 4,
  },
  info: {
    fontSize: 14,
    color: "#555",
  },
});