import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

const BANNER_HEIGHT = 200;
// Rasio asli banner_1.png = 3:1 (2172x724), jadi tidak melar
const IMAGE_WIDTH = BANNER_HEIGHT * 3;

export default function HeroBanner() {
  return (
    <View style={styles.container}>
      {/* GAMBAR: ditempel ke kanan, hanya bagian panggung yang kelihatan */}
      <Image
        source={require("@/assets/images/banner_1.png")}
        style={styles.image}
        resizeMode="cover"
      />

      {/* GRADIENT: menutup teks bawaan gambar di sisi kiri */}
      <LinearGradient
        colors={["#24105E", "#24105E", "rgba(36, 16, 94, 0.85)", "rgba(36, 16, 94, 0)"]}
        locations={[0, 0.42, 0.62, 1]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.overlay}
      />

      <View style={styles.content}>
        <View style={styles.labelContainer}>
          <View style={styles.labelDot} />
          <Text style={styles.tag}>YOUR NEXT EXPERIENCE</Text>
        </View>

        <Text style={styles.title}>
          Temukan Event{"\n"}
          <Text style={styles.titleAccent}>Favoritmu.</Text>
        </Text>

        <Text style={styles.description} numberOfLines={2}>
          Satu tempat untuk menemukan konser dan pengalaman seru berikutnya.
        </Text>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => router.push("/explore")}
        >
          <LinearGradient
            colors={["#7C3AED", "#E91E8C"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGradient}
          >
            <Text style={styles.buttonText}>Jelajahi Event</Text>
          </LinearGradient>
        </Pressable>
      </View>

      <View style={styles.bottomAccent} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    height: BANNER_HEIGHT,
    borderRadius: 20,
    overflow: "hidden",
    justifyContent: "center",
    backgroundColor: "#24105E",
  },

  image: {
    position: "absolute",
    top: 0,
    right: 0,
    width: IMAGE_WIDTH,
    height: BANNER_HEIGHT,
  },

  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  content: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    width: "68%",
    zIndex: 2,
  },

  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },

  labelDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#E91E8C",
  },

  tag: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "900",
  },

  titleAccent: {
    color: "#E9D5FF",
  },

  description: {
    color: "rgba(255, 255, 255, 0.9)",
    fontSize: 11,
    lineHeight: 16,
    marginTop: 6,
    marginBottom: 12,
    maxWidth: 210,
  },

  button: {
    alignSelf: "flex-start",
    borderRadius: 10,
    overflow: "hidden",
    elevation: 4,
  },

  buttonGradient: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },

  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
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