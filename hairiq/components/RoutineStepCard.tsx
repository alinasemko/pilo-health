import * as Haptics from "expo-haptics";
import React from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import type { RoutineStep } from "@/context/AppContext";

const CATEGORY_ICONS: Record<RoutineStep["category"], string> = {
  cleanse: "droplet",
  condition: "heart",
  treat: "zap",
  style: "scissors",
  protect: "shield",
};

const FREQUENCY_LABEL: Record<RoutineStep["frequency"], string> = {
  daily: "Daily",
  weekly: "Weekly",
  biweekly: "Every 2 weeks",
};

interface RoutineStepCardProps {
  step: RoutineStep;
  onToggle: (id: string, completed: boolean) => void;
}

export function RoutineStepCard({ step, onToggle }: RoutineStepCardProps) {
  const colors = useColors();
  const scale = React.useRef(new Animated.Value(1)).current;

  const handleToggle = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onToggle(step.id, !step.completed);
  };

  const iconName = CATEGORY_ICONS[step.category] as keyof typeof Feather.glyphMap;

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        style={[
          styles.card,
          {
            backgroundColor: step.completed ? colors.secondary : colors.card,
            borderColor: step.completed ? colors.primary : colors.border,
          },
        ]}
        onPress={handleToggle}
        activeOpacity={0.85}
      >
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: step.completed
                ? colors.primary
                : colors.secondary,
            },
          ]}
        >
          <Feather
            name={iconName}
            size={18}
            color={step.completed ? colors.primaryForeground : colors.primary}
          />
        </View>

        <View style={styles.content}>
          <Text
            style={[
              styles.title,
              {
                color: step.completed ? colors.mutedForeground : colors.foreground,
                textDecorationLine: step.completed ? "line-through" : "none",
              },
            ]}
          >
            {step.title}
          </Text>
          <Text
            style={[styles.description, { color: colors.mutedForeground }]}
            numberOfLines={2}
          >
            {step.description}
          </Text>
          <View style={styles.badge}>
            <View
              style={[styles.badgePill, { backgroundColor: colors.muted }]}
            >
              <Text style={[styles.badgeText, { color: colors.mutedForeground }]}>
                {FREQUENCY_LABEL[step.frequency]}
              </Text>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.check,
            {
              backgroundColor: step.completed ? colors.primary : "transparent",
              borderColor: step.completed ? colors.primary : colors.border,
            },
          ]}
        >
          {step.completed && (
            <Feather name="check" size={14} color={colors.primaryForeground} />
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  title: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    marginBottom: 3,
  },
  description: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 6,
  },
  badge: {
    flexDirection: "row",
  },
  badgePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  badgeText: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
});
