import { StyleSheet, Text, View } from "react-native";

export default function KidsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Režim pro děti 👧🧒</Text>
      <Text style={styles.text}>
        Tady časem bude přehled úkolů pro Viktora a Ariu – kids friendly verze,
        body, emoji atd.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#EFF6FF",
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 12,
  },
  text: {
    fontSize: 16,
    color: "#374151",
  },
});