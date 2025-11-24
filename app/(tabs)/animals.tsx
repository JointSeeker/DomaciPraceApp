import { StyleSheet, Text, View } from "react-native";

export default function AnimalsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Zvířata 🐔🐰🐶🐱</Text>
      <Text style={styles.text}>
        Tady časem uděláme plán krmení slepic a králíků, kontrolu vody, venčení
        psa a připomenutí krmení koček.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#FEF9C3",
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