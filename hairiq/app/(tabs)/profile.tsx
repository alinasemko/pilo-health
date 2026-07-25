import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CONCERN_LABELS: Record<string, string> = {
  dryness: "Dryness",
  oiliness: "Oiliness",
  hairloss: "Hair Loss",
  dandruff: "Dandruff",
  frizz: "Frizz",
  damage: "Damage",
  thinning: "Thinning",
  growth: "Growth",
};

const HAIR_TYPE_LABELS: Record<string, string> = {
  straight: "Straight",
  wavy: "Wavy",
  curly: "Curly",
  coily: "Coily",
};

const SCALP_TYPE_LABELS: Record<string, string> = {
  normal: "Balanced",
  oily: "Oily",
  dry: "Dry",
  combination: "Combination",
};

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const { profile, analyses, scoreHistory } = useApp();

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const handleReset = () => {
    if (Platform.OS === "web") {
      AsyncStorage.clear().then(() => router.replace("/onboarding"));
      return;
    }
    Alert.alert(
      "Reset Profile",
      "This will delete all your data including analyses and progress. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.clear();
            router.replace("/onboarding");
          },
        },
      ]
    );
  };

  if (!profile) return null;

  const streakDays = (() => {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < scoreHistory.length; i++) {
      const d = new Date(scoreHistory[scoreHistory.length - 1 - i].date);
      const diff = Math.floor((today.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
      if (diff <= streak + 1) streak++;
      else break;
    }
    return streak;
  })();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingTop: topPad + 16,
        paddingBottom: bottomPad + 100,
        paddingHorizontal: 20,
      }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { color: colors.foreground }]}>Profile</Text>

      <View
        style={[
          styles.profileCard,
          { backgroundColor: colors.primary },
        ]}
      >
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarLargeText}>
            {profile.name?.[0]?.toUpperCase() || "?"}
          </Text>
        </View>
        <Text style={styles.profileName}>{profile.name}</Text>
        <View style={styles.profileBadges}>
          <View style={styles.profileBadge}>
            <Text style={styles.profileBadgeText}>
              {HAIR_TYPE_LABELS[profile.hairType]}
            </Text>
          </View>
          <View style={styles.profileBadge}>
            <Text style={styles.profileBadgeText}>
              {SCALP_TYPE_LABELS[profile.scalpType]} Scalp
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.statsRow}>
        {[
          { label: "Scans", value: analyses.length },
          { label: "Day Streak", value: streakDays },
          { label: "Avg Score", value: scoreHistory.length > 0 ? Math.round(scoreHistory.reduce((a, b) => a + b.score, 0) / scoreHistory.length) : "—" },
        ].map((s, i) => (
          <View
            key={i}
            style={[
              styles.statCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {s.value}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              {s.label}
            </Text>
          </View>
        ))}
      </View>

      <View
        style={[
          styles.infoCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>
          Hair Profile
        </Text>
        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>
            Hair Type
          </Text>
          <Text style={[styles.infoValue, { color: colors.foreground }]}>
            {HAIR_TYPE_LABELS[profile.hairType]}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>
            Scalp Type
          </Text>
          <Text style={[styles.infoValue, { color: colors.foreground }]}>
            {SCALP_TYPE_LABELS[profile.scalpType]}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View>
          <Text style={[styles.infoLabel, { color: colors.mutedForeground, marginBottom: 8 }]}>
            Concerns
          </Text>
          <View style={styles.concernsWrap}>
            {profile.concerns.map((c) => (
              <View
                key={c}
                style={[styles.concernChip, { backgroundColor: colors.secondary, borderColor: colors.border }]}
              >
                <Text style={[styles.concernChipText, { color: colors.primary }]}>
                  {CONCERN_LABELS[c]}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.editBtn,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
        onPress={() => router.push("/onboarding")}
      >
        <Feather name="edit-2" size={16} color={colors.primary} />
        <Text style={[styles.editBtnText, { color: colors.primary }]}>
          Update Profile
        </Text>
        <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.resetBtn,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
        onPress={handleReset}
      >
        <Feather name="trash-2" size={16} color={colors.destructive} />
        <Text style={[styles.resetBtnText, { color: colors.destructive }]}>
          Reset All Data
        </Text>
        <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  pageTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    marginBottom: 16,
  },
  profileCard: {
    padding: 24,
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 16,
    gap: 8,
  },
  avatarLarge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  avatarLargeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 30,
    color: "#fff",
  },
  profileName: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: "#fff",
  },
  profileBadges: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  profileBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  profileBadgeText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: "#fff",
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
  },
  statLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
  },
  infoCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  cardTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },
  infoLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
  },
  infoValue: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
  concernsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  concernChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  concernChipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
    marginBottom: 10,
  },
  editBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    flex: 1,
  },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  resetBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    flex: 1,
  },
});
