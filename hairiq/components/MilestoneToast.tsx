import React, { useEffect, useRef } from "react";
import { Animated, Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import type { Milestone } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface MilestoneToastProps {
  milestone: Milestone;
  onHide: () => void;
}

export function MilestoneToast({ milestone, onHide }: MilestoneToastProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(opacity, { toValue: 1, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: -20, duration: 300, useNativeDriver: true }),
      ]).start(onHide);
    }, 3500);

    return () => clearTimeout(timer);
  }, []);

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          backgroundColor: colors.card,
          borderColor: colors.accent,
          top: topPad + 16,
          opacity,
          transform: [{ translateY }],
        },
      ]}
      pointerEvents="none"
    >
      <View style={[styles.iconWrap, { backgroundColor: colors.accent }]}>
        <Feather
          name={milestone.icon as keyof typeof Feather.glyphMap}
          size={16}
          color="#fff"
        />
      </View>
      <View style={styles.text}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {milestone.title} unlocked!
        </Text>
        <Text style={[styles.desc, { color: colors.mutedForeground }]}>
          {milestone.description}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    gap: 12,
    zIndex: 9999,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { flex: 1 },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    marginBottom: 1,
  },
  desc: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
});
