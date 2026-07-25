import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ForecastCard } from "@/components/ForecastCard";
import { MilestoneToast } from "@/components/MilestoneToast";
import { ScoreRing } from "@/components/ScoreRing";
import { StreakRewardModal } from "@/components/StreakRewardModal";
import { StreakWeekTracker } from "@/components/StreakWeekTracker";
import { useApp } from "@/context/AppContext";
import type { Milestone, StreakRewardResult } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const piloLogo = require("../../assets/images/pilo-logo-transparent.png");

function StreakRewardCard({
  onPress,
  streakCount,
  isBonusClaim,
}: {
  onPress: () => void;
  streakCount: number;
  isBonusClaim: boolean;
}) {
  const colors = useColors();
  const holdProgress = useRef(new Animated.Value(0)).current;
  const holdAnim = useRef<Animated.CompositeAnimation | null>(null);
  const glow = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1.04, duration: 1400, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0.98, duration: 1400, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const startHold = () => {
    holdAnim.current = Animated.timing(holdProgress, {
      toValue: 1,
      duration: 1100,
      useNativeDriver: false,
    });
    holdAnim.current.start(({ finished }) => {
      if (finished) {
        onPress();
        holdProgress.setValue(0);
      }
    });
  };

  const cancelHold = () => {
    holdAnim.current?.stop();
    Animated.timing(holdProgress, {
      toValue: 0,
      duration: 250,
      useNativeDriver: false,
    }).start();
  };

  const barWidth = holdProgress.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });
  const barColor = holdProgress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ["#A7F3D0", "#34D399", "#10B981"],
  });

  return (
    <Animated.View style={{ transform: [{ scale: glow }], marginBottom: 14 }}>
      <LinearGradient
        colors={["#065F46", "#047857"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.rewardCard}
      >
        <View style={styles.rewardTop}>
          <View style={styles.rewardBadge}>
            <Text style={styles.rewardBadgeEmoji}>🎁</Text>
          </View>
          <View style={styles.rewardInfo}>
            <Text style={styles.rewardTitle}>
              {isBonusClaim ? "Bonus Spin Available!" : `${streakCount}-Day Streak Reward`}
            </Text>
            <Text style={styles.rewardSubtitle}>
              {isBonusClaim
                ? "You earned an extra try last week. Press & hold to claim."
                : "You've earned a mystery reward! Press & hold to reveal."}
            </Text>
          </View>
        </View>

        <View style={styles.holdTrack}>
          <Animated.View style={[styles.holdFill, { width: barWidth, backgroundColor: barColor }]} />
          <View style={styles.holdLabelRow}>
            <Feather name="lock" size={11} color="rgba(255,255,255,0.6)" />
            <Text style={styles.holdLabel}>Press & hold to reveal your reward</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.holdBtn}
          activeOpacity={0.9}
          onPressIn={startHold}
          onPressOut={cancelHold}
          delayLongPress={1100}
        >
          <Feather name="gift" size={18} color="#fff" />
          <Text style={styles.holdBtnText}>Hold to Reveal</Text>
        </TouchableOpacity>
      </LinearGradient>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    profile, latestScore, forecastScore, currentRoutine,
    analyses, streaks, weather, newMilestones, clearNewMilestones,
    performCheckIn, canClaimStreakReward, claimStreakReward, streakRewardState,
  } = useApp();

  const hasCheckedIn = useRef(false);
  const [toastMilestone, setToastMilestone] = useState<Milestone | null>(null);
  const [milestoneQueue, setMilestoneQueue] = useState<Milestone[]>([]);
  const [rewardModalVisible, setRewardModalVisible] = useState(false);
  const [pendingReward, setPendingReward] = useState<StreakRewardResult | null>(null);

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  useEffect(() => {
    if (!hasCheckedIn.current) {
      hasCheckedIn.current = true;
      performCheckIn();
    }
  }, []);

  useEffect(() => {
    if (newMilestones.length > 0) {
      setMilestoneQueue((prev) => [...prev, ...newMilestones]);
      clearNewMilestones();
    }
  }, [newMilestones]);

  useEffect(() => {
    if (milestoneQueue.length > 0 && !toastMilestone) {
      setToastMilestone(milestoneQueue[0]);
      setMilestoneQueue((prev) => prev.slice(1));
    }
  }, [milestoneQueue, toastMilestone]);

  const handleRevealReward = () => {
    const result = claimStreakReward();
    setPendingReward(result);
    setRewardModalVisible(true);
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  const pendingSteps = currentRoutine?.steps.filter((s) => !s.completed).length ?? 0;
  const completionRate = currentRoutine?.completionRate ?? 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {toastMilestone && (
        <MilestoneToast
          milestone={toastMilestone}
          onHide={() => setToastMilestone(null)}
        />
      )}

      <StreakRewardModal
        visible={rewardModalVisible}
        reward={pendingReward}
        onClose={() => setRewardModalVisible(false)}
      />

      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{
          paddingTop: topPad + 16,
          paddingBottom: bottomPad + 100,
          paddingHorizontal: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <View style={styles.topLeft}>
            <Image
              source={piloLogo}
              style={styles.logo}
              tintColor={colors.foreground}
              resizeMode="contain"
            />
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
              {greeting()}, {profile?.name?.split(" ")[0] || "there"} 👋
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/profile")}
            style={[styles.avatarBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.avatarText, { color: colors.primaryForeground }]}>
              {profile?.name?.[0]?.toUpperCase() || "?"}
            </Text>
          </TouchableOpacity>
        </View>

        {streaks.checkInStreak > 1 && !canClaimStreakReward && (
          <View style={[styles.streakBanner, { backgroundColor: "#FEF3C7", borderColor: "#FDE68A" }]}>
            <Feather name="zap" size={14} color="#D97706" />
            <Text style={[styles.streakBannerText, { color: "#92400E" }]}>
              {streaks.checkInStreak}-day streak! Keep it up 🔥
            </Text>
          </View>
        )}

        {canClaimStreakReward && (
          <StreakRewardCard
            onPress={handleRevealReward}
            streakCount={streaks.checkInStreak}
            isBonusClaim={
              streakRewardState.bonusClaimAvailable &&
              streaks.checkInStreak - streakRewardState.lastClaimedAtStreak < 7
            }
          />
        )}

        {streakRewardState.streakBuffer && (
          <View style={[styles.bufferBanner, { backgroundColor: "#EEF2FF", borderColor: "#C7D2FE" }]}>
            <Text style={{ fontSize: 14 }}>🛡️</Text>
            <Text style={[styles.streakBannerText, { color: "#3730A3" }]}>
              Streak Shield active — miss a day and you're still safe!
            </Text>
          </View>
        )}

        {streakRewardState.activeDiscount > 0 && (
          <View style={[styles.discountBanner, { backgroundColor: "#F0FDF4", borderColor: "#BBF7D0" }]}>
            <Text style={{ fontSize: 14 }}>🏷️</Text>
            <Text style={[styles.streakBannerText, { color: "#065F46" }]}>
              {streakRewardState.activeDiscount}% discount active in Shop!
            </Text>
          </View>
        )}

        <StreakWeekTracker
          checkInStreak={streaks.checkInStreak}
          lastCheckIn={streaks.lastCheckIn}
        />

        {latestScore !== null ? (
          <View style={[styles.scoreCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.scoreLeft}>
              <ScoreRing score={latestScore} size={110} />
            </View>
            <View style={styles.scoreRight}>
              <Text style={[styles.scoreTitle, { color: colors.foreground }]}>Hair Score</Text>
              <Text style={[styles.scoreDate, { color: colors.mutedForeground }]}>
                {analyses.length > 0
                  ? new Date(analyses[0].date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                  : "Today"}
              </Text>
              <View style={styles.scoreBadges}>
                <View style={[styles.badge, { backgroundColor: colors.secondary }]}>
                  <Feather name="droplet" size={10} color={colors.primary} />
                  <Text style={[styles.badgeText, { color: colors.primary }]}>
                    {analyses[0]?.moisture ?? "--"}
                  </Text>
                </View>
                <View style={[styles.badge, { backgroundColor: colors.secondary }]}>
                  <Feather name="shield" size={10} color={colors.primary} />
                  <Text style={[styles.badgeText, { color: colors.primary }]}>
                    {analyses[0]?.scalpHealth ?? "--"}
                  </Text>
                </View>
                <View style={[styles.badge, { backgroundColor: colors.secondary }]}>
                  <Feather name="zap" size={10} color={colors.primary} />
                  <Text style={[styles.badgeText, { color: colors.primary }]}>
                    {analyses[0]?.damage ?? "--"}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        ) : (
          <View style={[styles.noScoreCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="camera" size={28} color={colors.mutedForeground} />
            <Text style={[styles.noScoreTitle, { color: colors.foreground }]}>No Hair Score Yet</Text>
            <Text style={[styles.noScoreSubtitle, { color: colors.mutedForeground }]}>
              Upload a photo to get your first analysis
            </Text>
            <TouchableOpacity
              style={[styles.scanBtn, { backgroundColor: colors.primary }]}
              onPress={() => router.push("/(tabs)/capture")}
            >
              <Feather name="zap" size={16} color={colors.primaryForeground} />
              <Text style={[styles.scanBtnText, { color: colors.primaryForeground }]}>Scan My Hair</Text>
            </TouchableOpacity>
          </View>
        )}

        {latestScore !== null && forecastScore !== null && currentRoutine && (
          <ForecastCard
            currentScore={latestScore}
            forecastScore={forecastScore}
            completionRate={completionRate}
            weather={weather}
          />
        )}

        <View style={styles.quickActionsTitle}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Explore</Text>
        </View>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/(tabs)/capture")}
          >
            <Feather name="camera" size={22} color={colors.primaryForeground} />
            <Text style={[styles.actionLabel, { color: colors.primaryForeground }]}>New Scan</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}
            onPress={() => router.push("/(tabs)/progress")}
          >
            <Feather name="trending-up" size={22} color={colors.primary} />
            <Text style={[styles.actionLabel, { color: colors.foreground }]}>Progress</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}
            onPress={() => router.push("/(tabs)/videos")}
          >
            <Feather name="play-circle" size={22} color={colors.primary} />
            <Text style={[styles.actionLabel, { color: colors.foreground }]}>Videos</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}
            onPress={() => router.push("/(tabs)/insights")}
          >
            <Feather name="bar-chart-2" size={22} color={colors.primary} />
            <Text style={[styles.actionLabel, { color: colors.foreground }]}>Insights</Text>
          </TouchableOpacity>
        </View>

        {currentRoutine && (
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 4 }]}>
              This Week's Routine
            </Text>
            <View style={[styles.routinePreview, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.routineBar}>
                <View style={[styles.routineTrack, { backgroundColor: colors.muted }]}>
                  <View style={[styles.routineFill, { backgroundColor: colors.primary, width: `${completionRate}%` }]} />
                </View>
                <Text style={[styles.routinePercent, { color: colors.primary }]}>{completionRate}%</Text>
              </View>
              <Text style={[styles.routineCaption, { color: colors.mutedForeground }]}>
                {pendingSteps} step{pendingSteps !== 1 ? "s" : ""} remaining this week
              </Text>
              <TouchableOpacity
                style={[styles.routineLink, { borderTopColor: colors.border }]}
                onPress={() => router.push("/(tabs)/routine")}
              >
                <Text style={[styles.routineLinkText, { color: colors.primary }]}>View full routine</Text>
                <Feather name="arrow-right" size={14} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {analyses.length > 0 && (
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 4 }]}>
              Recent Insight
            </Text>
            <TouchableOpacity
              style={[styles.insightCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push("/(tabs)/insights")}
            >
              <View style={[styles.insightIcon, { backgroundColor: colors.secondary }]}>
                <Feather name="bar-chart-2" size={18} color={colors.primary} />
              </View>
              <View style={styles.insightText}>
                <Text style={[styles.insightTitle, { color: colors.foreground }]}>
                  {analyses[0].summary}
                </Text>
                <Text style={[styles.insightLink, { color: colors.primary }]}>
                  See all insights →
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  logo: {
    width: 80,
    height: 30,
    marginBottom: 4,
  },
  topLeft: {
    justifyContent: "center",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  greeting: { fontFamily: "Inter_400Regular", fontSize: 14 },
  avatarBtn: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: "center", justifyContent: "center",
  },
  avatarText: { fontFamily: "Inter_700Bold", fontSize: 17 },
  streakBanner: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
    gap: 8,
  },
  bufferBanner: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
    gap: 8,
  },
  discountBanner: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
    gap: 8,
  },
  streakBannerText: { fontFamily: "Inter_600SemiBold", fontSize: 13, flex: 1 },

  rewardCard: {
    borderRadius: 18,
    padding: 18,
    gap: 14,
  },
  rewardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  rewardBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  rewardBadgeEmoji: { fontSize: 26, textAlign: "center" },
  rewardInfo: { flex: 1 },
  rewardTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: "#fff",
    marginBottom: 3,
  },
  rewardSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.75)",
    lineHeight: 17,
  },
  holdTrack: {
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.15)",
    overflow: "hidden",
    justifyContent: "center",
  },
  holdFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 10,
  },
  holdLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
  },
  holdLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
  },
  holdBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  holdBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: "#fff",
  },

  scoreCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 12,
    gap: 16,
  },
  scoreLeft: {},
  scoreRight: { flex: 1 },
  scoreTitle: { fontFamily: "Inter_700Bold", fontSize: 17, marginBottom: 2 },
  scoreDate: { fontFamily: "Inter_400Regular", fontSize: 12, marginBottom: 10 },
  scoreBadges: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 4,
  },
  badgeText: { fontFamily: "Inter_600SemiBold", fontSize: 11 },
  noScoreCard: {
    alignItems: "center",
    padding: 28,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 12,
    gap: 8,
  },
  noScoreTitle: { fontFamily: "Inter_700Bold", fontSize: 17 },
  noScoreSubtitle: { fontFamily: "Inter_400Regular", fontSize: 13, textAlign: "center", marginBottom: 6 },
  scanBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
    marginTop: 4,
  },
  scanBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  quickActionsTitle: { marginTop: 4 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 17, marginBottom: 12 },
  quickActions: { flexDirection: "row", gap: 8, marginBottom: 20, flexWrap: "wrap" },
  actionCard: {
    flex: 1,
    minWidth: 70,
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 16,
    gap: 7,
  },
  actionLabel: { fontFamily: "Inter_500Medium", fontSize: 11, textAlign: "center" },
  routinePreview: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  routineBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 6,
  },
  routineTrack: { flex: 1, height: 6, borderRadius: 3, overflow: "hidden" },
  routineFill: { height: "100%", borderRadius: 3 },
  routinePercent: { fontFamily: "Inter_700Bold", fontSize: 14, minWidth: 36, textAlign: "right" },
  routineCaption: { fontFamily: "Inter_400Regular", fontSize: 12, marginBottom: 12 },
  routineLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 4,
  },
  routineLinkText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  insightCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    marginBottom: 8,
  },
  insightIcon: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
  },
  insightText: { flex: 1 },
  insightTitle: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19, marginBottom: 6 },
  insightLink: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
});
