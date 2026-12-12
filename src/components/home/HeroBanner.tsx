
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function HeroBanner() {
  return (
    <LinearGradient
      colors={["#32145B", "#4B1C83", "#54218E"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      {/* Decorative background */}
      <View style={styles.glow} />
      <View style={styles.ringOuter} />
      <View style={styles.ringInner} />

      <View style={styles.content}>
        <View style={styles.labelContainer}>
          <View style={styles.labelDot} />
          <Text style={styles.tag}>YOUR NEXT EXPERIENCE</Text>
        </View>

        <Text style={styles.title}>
          Temukan Event{"\n"}
          <Text style={styles.titleAccent}>Favoritmu.</Text>
        </Text>

        <Text style={styles.description}>
          Satu tempat untuk menemukan konser dan pengalaman seru berikutnya.
        </Text>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => router.push("/explore" as any)}
        >
          <Text style={styles.buttonText}>Jelajahi Event</Text>
          <Text style={styles.arrow}>→</Text>
        </Pressable>
      </View>

      <View style={styles.musicDecoration}>
        <Text style={styles.music}>♫</Text>
        <View style={styles.musicLine} />
      </View>

      <View style={styles.bottomAccent} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    minHeight: 240,
    borderRadius: 25,
    overflow: "hidden",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(196, 160, 255, 0.18)",
  },
  content: {
    paddingHorizontal: 23,
    paddingVertical: 25,
    width: "90%",
    zIndex: 2,
  },
  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 18,
  },
  labelDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#E91E8C",
  },
  tag: {
    color: "#D8C4F2",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 29,
    lineHeight: 36,
    fontWeight: "900",
  },
  titleAccent: {
    color: "#E9D5FF",
  },
  description: {
    color: "#D4C4E7",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 12,
    marginBottom: 21,
    maxWidth: 260,
  },
  button: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 12,
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  buttonText: {
    color: "#54218E",
    fontSize: 12,
    fontWeight: "800",
  },
  arrow: {
    color: "#54218E",
    fontSize: 17,
    fontWeight: "800",
  },
  musicDecoration: {
    position: "absolute",
    right: 20,
    top: 45,
    alignItems: "center",
    opacity: 0.15,
  },
  music: {
    color: "#FFFFFF",
    fontSize: 90,
    fontWeight: "900",
  },
  musicLine: {
    width: 65,
    height: 2,
    backgroundColor: "#FFFFFF",
    borderRadius: 5,
    marginTop: -8,
  },
  glow: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 100,
    backgroundColor: "rgba(124, 58, 237, 0.22)",
    right: -55,
    top: -70,
  },
  ringOuter: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    right: -80,
    bottom: -105,
  },
  ringInner: {
    position: "absolute",
    width: 135,
    height: 135,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    right: -52,
    bottom: -77,
  },
  bottomAccent: {
    position: "absolute",
    width: 55,
    height: 3,
    borderRadius: 5,
    backgroundColor: "#E91E8C",
    bottom: 0,
    left: 24,
  },
});
