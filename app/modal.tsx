import { StyleSheet, Text, View } from "react-native";

export default function ModalScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nastavení / Info</Text>
      <Text style={styles.text}>
        Tady později přidáme nastavení rotace úkolů, přepínač, zda jsou tento
        týden děti u tebe, a správu bodů a odměn.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "white",
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 12,
  },
  text: {
    fontSize: 16,
    color: "#4B5563",
  },
});
