import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import type { WeatherData } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface ForecastCardProps {
  currentScore: number;
  forecastScore: number;
  completionRate: number;
  weather: WeatherData | null;
}

const CONDITION_META: Record<WeatherData["condition"], { icon: string; label: string; hairImpact: string; delta: number }> = {
  humid: { icon: "cloud-drizzle", label: "Humid", hairImpact: "Frizz risk high", delta: -3 },
  dry: { icon: "sun", label: "Dry Air", hairImpact: "Moisture loss risk", delta: -2 },
  rainy: { icon: "cloud-rain", label: "Rainy", hairImpact: "Extra hydration needed", delta: -1 },
  cloudy: { icon: "cloud", label: "Cloudy", hairImpact: "Neutral conditions", delta: 0 },
  sunny: { icon: "sun", label: "Sunny", hairImpact: "UV protection advised", delta: 0 },
  windy: { icon: "wind", label: "Windy", hairImpact: "Detangle before going out", delta: -1 },
};

export function ForecastCard({ currentScore, forecastScore, completionRate, weather }: ForecastCardProps) {
  const colors = useColors();
  const delta = forecastScore - currentScore;

  const weatherMeta = weather ? CONDITION_META[weather.condition] : null;

  const forecastItems = [
    {
      icon: "trending-up" as const,
      label: "Projected Score",
      value: `${forecastScore}`,
      note: `${delta >= 0 ? "+" : ""}${delta} pts`,
      positive: delta >= 0,
    },
    {
      icon: "check-circle" as const,
      label: "Routine",
      value: `${completionRate}%`,
      note: completionRate >= 70 ? "On track" : "Needs boost",
      positive: completionRate >= 70,
    },
    {
      icon: (weatherMeta?.icon ?? "cloud") as "sun" | "cloud" | "wind" | "cloud-rain" | "cloud-drizzle",
      label: "Weather",
      value: weatherMeta?.label ?? "—",
      note: weatherMeta?.hairImpact ?? "Loading...",
      positive: (weatherMeta?.delta ?? 0) >= 0,
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: colors.secondary }]}>
          <Feather name="cloud" size={16} color={colors.primary} />
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>Hair Forecast</Text>
        {weather && (
          <View style={[styles.weatherPill, { backgroundColor: colors.muted }]}>
            <Feather name="thermometer" size={10} color={colors.mutedForeground} />
            <Text style={[styles.weatherPillText, { color: colors.mutedForeground }]}>
              {weather.temperature}° · {weather.humidity}% humidity
            </Text>
          </View>
        )}
      </View>

      <View style={styles.items}>
        {forecastItems.map((item, i) => (
          <View
            key={i}
            style={[
              styles.item,
              i < forecastItems.length - 1 && { borderRightWidth: 1, borderRightColor: colors.border },
            ]}
          >
            <Feather
              name={item.icon}
              size={14}
              color={item.positive ? colors.success : colors.warning}
              style={{ marginBottom: 4 }}
            />
            <Text style={[styles.itemValue, { color: item.positive ? colors.success : colors.warning }]}>
              {item.value}
            </Text>
            <Text style={[styles.itemLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
            <Text style={[styles.itemNote, { color: colors.mutedForeground }]} numberOfLines={2}>{item.note}</Text>
          </View>
        ))}
      </View>

      {weather && weather.humidity > 70 && (
        <View style={[styles.alert, { backgroundColor: "#FEF3C7" }]}>
          <Feather name="alert-triangle" size={12} color="#D97706" />
          <Text style={[styles.alertText, { color: "#92400E" }]}>
            High humidity today — use your frizz shield before going outside
          </Text>
        </View>
      )}
      {weather && weather.humidity < 35 && (
        <View style={[styles.alert, { backgroundColor: colors.secondary }]}>
          <Feather name="info" size={12} color={colors.primary} />
          <Text style={[styles.alertText, { color: colors.foreground }]}>
            Very dry air — apply a leave-in conditioner to lock in moisture
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
    gap: 8,
  },
  iconWrap: {
    width: 30, height: 30, borderRadius: 10,
    alignItems: "center", justifyContent: "center",
  },
  title: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    flex: 1,
  },
  weatherPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 3,
  },
  weatherPillText: {
    fontFamily: "Inter_400Regular",
    fontSize: 10,
  },
  items: {
    flexDirection: "row",
  },
  item: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  itemValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    marginBottom: 1,
  },
  itemLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    textAlign: "center",
  },
  itemNote: {
    fontFamily: "Inter_400Regular",
    fontSize: 9,
    textAlign: "center",
    marginTop: 2,
  },
  alert: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 10,
    borderRadius: 10,
    marginTop: 12,
    gap: 6,
  },
  alertText: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    flex: 1,
    lineHeight: 16,
  },
});
