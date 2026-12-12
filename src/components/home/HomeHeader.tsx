
import { StyleSheet, TextInput, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type HomeHeaderProps = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
};

export default function HomeHeader({
  searchQuery,
  onSearchChange,
}: HomeHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 14) }]}>
      <View style={styles.searchBox}>
        <MaterialCommunityIcons
          name="magnify"
          size={22}
          color="#8A8292"
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Cari konser, artis, atau event..."
          placeholderTextColor="#A49BAE"
          value={searchQuery}
          onChangeText={onSearchChange}
          returnKeyType="search"
        />
      </View>

      <View style={styles.action}>
        <View style={styles.iconCircle}>
          <MaterialCommunityIcons
            name="bell-outline"
            size={23}
            color="#7C3AED"
          />
        </View>
        <View style={styles.onlineDot} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  searchBox: {
    flex: 1,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    backgroundColor: "#F9F7FC",
    borderWidth: 1,
    borderColor: "#E7DDF2",
    borderRadius: 15,
  },
  searchInput: {
    flex: 1,
    color: "#241532",
    fontSize: 12,
    paddingVertical: 0,
  },
  action: {
    position: "relative",
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#F5F0FB",
    borderWidth: 1,
    borderColor: "#E7DDF2",
    alignItems: "center",
    justifyContent: "center",
  },
  onlineDot: {
    position: "absolute",
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#E91E8C",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    right: -1,
    top: -1,
  },
});
