import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { Feather } from "@expo/vector-icons";
import type { Analysis } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface SubScoreProps {
  label: string;
  value: number;
  icon: string;
  size?: number;
}

function SubScoreRing({ label, value, icon, size = 72 }: SubScoreProps) {
  const colors = useColors();
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  const color =
    value >= 75 ? colors.success : value >= 50 ? colors.warning : colors.destructive;

  return (
    <View style={[styles.subScore, { width: size }]}>
      <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Circle cx={size / 2} cy={size / 2} r={radius} stroke={colors.scoreTrack} strokeWidth={strokeWidth} fill="none" />
          <Circle
            cx={size / 2} cy={size / 2} r={radius}
            stroke={color} strokeWidth={strokeWidth} fill="none"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            rotation="-90" origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>
        <View style={styles.subCenter}>
          <Feather name={icon as keyof typeof Feather.glyphMap} size={14} color={color} />
          <Text style={[styles.subValue, { color }]}>{value}</Text>
        </View>
      </View>
      <Text style={[styles.subLabel, { color: colors.mutedForeground }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

interface AdvancedScoreBreakdownProps {
  analysis: Analysis;
}

export function AdvancedScoreBreakdown({ analysis }: AdvancedScoreBreakdownProps) {
  const colors = useColors();

  const subScores = [
    { label: "Scalp", value: analysis.scalpHealth, icon: "target" },
    { label: "Hydration", value: analysis.moisture, icon: "droplet" },
    { label: "Strength", value: analysis.hairStrength, icon: "shield" },
    { label: "Damage", value: analysis.damage, icon: "zap" },
    { label: "Consistency", value: analysis.consistency, icon: "repeat" },
  ];

  const getOverallLabel = (score: number) => {
    if (score >= 85) return { label: "Excellent", color: colors.success };
    if (score >= 70) return { label: "Good", color: colors.success };
    if (score >= 55) return { label: "Fair", color: colors.warning };
    return { label: "Needs Work", color: colors.destructive };
  };

  const { label, color } = getOverallLabel(analysis.score);

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>Score Breakdown</Text>
        <View style={[styles.badge, { backgroundColor: color + "22" }]}>
          <Text style={[styles.badgeText, { color }]}>{label}</Text>
        </View>
      </View>
      <View style={styles.rings}>
        {subScores.map((s) => (
          <SubScoreRing key={s.label} label={s.label} value={s.value} icon={s.icon} />
        ))}
      </View>
      <View style={[styles.legend, { borderTopColor: colors.border }]}>
        {[
          { label: "75–100", color: colors.success, text: "Excellent" },
          { label: "50–74", color: colors.warning, text: "Fair" },
          { label: "0–49", color: colors.destructive, text: "Needs Work" },
        ].map((l) => (
          <View key={l.label} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: l.color }]} />
            <Text style={[styles.legendText, { color: colors.mutedForeground }]}>{l.text} ({l.label})</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  rings: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 14,
  },
  subScore: {
    alignItems: "center",
    gap: 6,
  },
  subCenter: {
    alignItems: "center",
    gap: 2,
  },
  subValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
  },
  subLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    textAlign: "center",
  },
  legend: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 12,
    borderTopWidth: 1,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendText: {
    fontFamily: "Inter_400Regular",
    fontSize: 10,
  },
});
