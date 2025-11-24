import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Domácí práce – rodinná appka</Text>
      <Text style={styles.subtitle}>
        Týdenní přehled úkolů pro Vlasta, Ludva, Terezka, Viktor a Aria.
      </Text>

      <View style={styles.buttons}>
        <Link href="/kids" asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>Režim pro děti 👧🧒</Text>
          </Pressable>
        </Link>

        <Link href="/animals" asChild>
          <Pressable style={styles.buttonSecondary}>
            <Text style={styles.buttonText}>Zvířata 🐔🐰🐶🐱</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    backgroundColor: "#F9FAFB",
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: "#4B5563",
    marginBottom: 24,
  },
  buttons: {
    gap: 12,
  },
  button: {
    backgroundColor: "#2563EB",
    padding: 16,
    borderRadius: 12,
  },
  buttonSecondary: {
    backgroundColor: "#10B981",
    padding: 16,
    borderRadius: 12,
  },
  buttonText: {
    color: "white",
    textAlign: "center",
    fontWeight: "600",
  },
});