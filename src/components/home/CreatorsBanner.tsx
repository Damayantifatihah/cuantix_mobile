
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";

export default function CreatorsBanner() {
  return (
    <LinearGradient
      colors={["#32164F", "#65277F", "#982B83"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <View style={styles.glow} />

      <View style={styles.content}>
        <Text style={styles.label}>PUNYA EVENT SENDIRI?</Text>

        <Text style={styles.title}>
          Jadilah CuanTix{"\n"}
          <Text style={styles.highlight}>Creators!</Text>
        </Text>

        <Text style={styles.description}>
          Wujudkan event impianmu dan mulai jual tiket dengan mudah.
        </Text>
      </View>

      <Text style={styles.symbol}>✦</Text>
      <Text style={styles.smallSymbol}>✧</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginTop: 30,
    padding: 21,
    borderRadius: 20,
    overflow: "hidden",
    minHeight: 158,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  content: {
    width: "82%",
    zIndex: 1,
  },
  label: {
    color: "#E9C8F7",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.8,
    marginBottom: 10,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 20,
    lineHeight: 25,
    fontWeight: "900",
  },
  highlight: {
    color: "#F5B8E8",
  },
  description: {
    color: "#EAD8F0",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 9,
  },
  glow: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 100,
    backgroundColor: "rgba(233,30,140,0.16)",
    right: -35,
    bottom: -65,
  },
  symbol: {
    position: "absolute",
    right: 17,
    top: 8,
    color: "rgba(255,255,255,0.2)",
    fontSize: 85,
  },
  smallSymbol: {
    position: "absolute",
    right: 75,
    bottom: 17,
    color: "rgba(255,255,255,0.3)",
    fontSize: 25,
  },
});
