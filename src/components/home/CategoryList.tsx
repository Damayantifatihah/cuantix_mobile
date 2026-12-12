
import React from "react";
import { ScrollView, Pressable, Text, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

type Category = {
  name: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  accent: string;
  bgSoft: string;
  bgActive: string;
  borderSoft: string;
  borderActive: string;
  textColor: string;
  textActive: string;
};

const CATEGORIES: Category[] = [
  {
    name: "Semua",
    icon: "filter-variant",
    accent: "#7C3AED",
    bgSoft: "#FAF5FF",
    bgActive: "#F3E8FF",
    borderSoft: "#E9D5FF",
    borderActive: "#7C3AED",
    textColor: "#4C1D95",
    textActive: "#5B21B6",
  },
  {
    name: "Rock",
    icon: "guitar-electric",
    accent: "#F97316",
    bgSoft: "#FFF7ED",
    bgActive: "#FFEDD5",
    borderSoft: "#FED7AA",
    borderActive: "#F97316",
    textColor: "#9A3412",
    textActive: "#C2410C",
  },
  {
    name: "Pop",
    icon: "disc",
    accent: "#E91E8C",
    bgSoft: "#FDF2F8",
    bgActive: "#FCE7F3",
    borderSoft: "#FBCFE8",
    borderActive: "#E91E8C",
    textColor: "#9D174D",
    textActive: "#BE185D",
  },
  {
    name: "Indie",
    icon: "music",
    accent: "#8B5CF6",
    bgSoft: "#F5F3FF",
    bgActive: "#EDE9FE",
    borderSoft: "#DDD6FE",
    borderActive: "#8B5CF6",
    textColor: "#5B21B6",
    textActive: "#6D28D9",
  },
  {
    name: "EDM",
    icon: "radio",
    accent: "#3B82F6",
    bgSoft: "#EFF6FF",
    bgActive: "#DBEAFE",
    borderSoft: "#BFDBFE",
    borderActive: "#3B82F6",
    textColor: "#1E40AF",
    textActive: "#1D4ED8",
  },
  {
    name: "Jazz",
    icon: "microphone",
    accent: "#0D9488",
    bgSoft: "#F0FDFA",
    bgActive: "#CCFBF1",
    borderSoft: "#99F6E4",
    borderActive: "#0D9488",
    textColor: "#115E59",
    textActive: "#0F766E",
  },
];

type CategoryListProps = {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
};

export default function CategoryList({
  activeCategory,
  onCategoryChange,
}: CategoryListProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {CATEGORIES.map((category) => {
        const active = activeCategory === category.name;

        return (
          <Pressable
            key={category.name}
            onPress={() => onCategoryChange(category.name)}
            style={[
              styles.card,
              {
                backgroundColor: active
                  ? category.bgActive
                  : category.bgSoft,
                borderColor: active
                  ? category.borderActive
                  : category.borderSoft,
                borderWidth: active ? 2.5 : 1.5,
                transform: [{ scale: active ? 1.03 : 1 }],
              },
            ]}
          >
            <MaterialCommunityIcons
              name={category.icon}
              size={26}
              color={category.accent}
            />

            <Text
              style={[
                styles.label,
                {
                  color: active
                    ? category.textActive
                    : category.textColor,
                  fontWeight: active ? "700" : "600",
                },
              ]}
            >
              {category.name}
            </Text>

            {active && (
              <View
                style={[
                  styles.indicator,
                  { backgroundColor: category.accent },
                ]}
              />
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
  },
  card: {
    width: 98,
    height: 88,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  label: {
    fontSize: 12,
    letterSpacing: -0.2,
  },
  indicator: {
    position: "absolute",
    bottom: -5,
    width: 24,
    height: 4,
    borderRadius: 10,
  },
});
