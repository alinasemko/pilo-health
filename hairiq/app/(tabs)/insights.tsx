import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useApp } from "@/context/AppContext";
import type { FeedbackFeeling } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface Insight {
  id: string;
  title: string;
  body: string;
  icon: string;
  type: "positive" | "warning" | "neutral" | "milestone";
}

const FEELING_LABELS: Record<FeedbackFeeling, string> = {
  softer: "Softer",
  shinier: "Shinier",
  less_oily: "Less Oily",
  less_frizzy: "Less Frizzy",
  stronger: "Stronger",
  more_volume: "More Volume",
  scalp_relief: "Scalp Relief",
  no_change: "No Change",
  worse: "Worse",
};

function generateInsights(
  analyses: ReturnType<typeof useApp>["analyses"],
  feedbackLog: ReturnType<typeof useApp>["feedbackLog"],
  streaks: ReturnType<typeof useApp>["streaks"],
  currentRoutine: ReturnType<typeof useApp>["currentRoutine"]
): Insight[] {
  const insights: Insight[] = [];

  if (analyses.length === 0) return insights;

  if (analyses.length >= 2) {
    const latest = analyses[0];
    const prev = analyses[1];
    const scoreDelta = latest.score - prev.score;
    if (scoreDelta >= 5) {
      insights.push({
        id: "score_trend_up",
        title: "Your hair is improving",
        body: `Your Hair Score jumped ${scoreDelta} points since your last scan. Keep following your routine — it's working.`,
        icon: "trending-up",
        type: "positive",
      });
    } else if (scoreDelta <= -5) {
      insights.push({
        id: "score_trend_down",
        title: "Score dipped slightly",
        body: `Your score dropped ${Math.abs(scoreDelta)} points since last scan. Focus on hydration and scalp care this week.`,
        icon: "trending-down",
        type: "warning",
      });
    }

    if (latest.moisture < 50 && prev.moisture < 50) {
      insights.push({
        id: "chronic_dryness",
        title: "Persistent dryness detected",
        body: "Your moisture levels have been low across multiple scans. Consider adding a weekly deep conditioning mask to your routine.",
        icon: "droplet",
        type: "warning",
      });
    }

    if (latest.scalpHealth > 70 && prev.scalpHealth > 70) {
      insights.push({
        id: "scalp_consistent",
        title: "Scalp health is stable",
        body: "Your scalp has been consistently healthy across your last two scans. Great work maintaining your routine.",
        icon: "target",
        type: "positive",
      });
    }
  }

  if (feedbackLog.length >= 3) {
    const feelingCounts: Partial<Record<FeedbackFeeling, number>> = {};
    feedbackLog.slice(0, 5).forEach((f) => {
      f.feelings.forEach((feeling) => {
        feelingCounts[feeling] = (feelingCounts[feeling] ?? 0) + 1;
      });
    });

    const topFeelings = Object.entries(feelingCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 2)
      .map(([key]) => FEELING_LABELS[key as FeedbackFeeling]);

    if (topFeelings.length > 0) {
      insights.push({
        id: "feedback_pattern",
        title: "You consistently feel " + topFeelings.join(" & ").toLowerCase(),
        body: `After completing your routine, you've reported ${topFeelings.join(" and ").toLowerCase()} most often. This suggests your current routine is hitting the right notes.`,
        icon: "smile",
        type: "positive",
      });
    }

    const negativeCount = feedbackLog.slice(0, 5).filter((f) =>
      f.feelings.includes("worse") || f.feelings.includes("no_change")
    ).length;
    if (negativeCount >= 2) {
      insights.push({
        id: "no_change_pattern",
        title: "Routine may need adjusting",
        body: "You've reported little to no improvement after recent routines. It might be time to switch up your products or technique.",
        icon: "alert-circle",
        type: "warning",
      });
    }
  }

  if (streaks.checkInStreak >= 7) {
    insights.push({
      id: "streak_insight",
      title: `${streaks.checkInStreak}-day check-in streak`,
      body: "Consistency is the #1 predictor of hair health improvement. You're doing great — keep the momentum going.",
      icon: "zap",
      type: "milestone",
    });
  }

  if (currentRoutine && currentRoutine.completionRate >= 80) {
    insights.push({
      id: "high_completion",
      title: "Excellent routine completion",
      body: `You've completed ${currentRoutine.completionRate}% of this week's steps. Users with 80%+ completion see significantly better scan results.`,
      icon: "check-circle",
      type: "positive",
    });
  } else if (currentRoutine && currentRoutine.completionRate < 40) {
    insights.push({
      id: "low_completion",
      title: "Boost your routine",
      body: `Only ${currentRoutine.completionRate}% of this week's steps completed. Even one extra step per day can shift your Hair Score by 3–5 points.`,
      icon: "list",
      type: "warning",
    });
  }

  if (analyses.length >= 4) {
    const recentScores = analyses.slice(0, 4).map((a) => a.score);
    const avg = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
    const variance = recentScores.reduce((sum, s) => sum + Math.abs(s - avg), 0) / recentScores.length;
    if (variance < 5) {
      insights.push({
        id: "stable_score",
        title: "Hair health is stabilising",
        body: "Your scores have been consistent over the last 4 scans. This is a great sign — your hair is finding a healthy equilibrium.",
        icon: "bar-chart-2",
        type: "positive",
      });
    } else if (variance > 15) {
      insights.push({
        id: "fluctuating_score",
        title: "Score fluctuating significantly",
        body: "Your hair scores vary a lot between scans. This can indicate inconsistent routine adherence or environmental factors. Try to scan at the same time each week.",
        icon: "activity",
        type: "warning",
      });
    }
  }

  if (insights.length === 0) {
    insights.push({
      id: "keep_scanning",
      title: "Build your insights baseline",
      body: "Complete 2–3 more scans and a full week's routine to start seeing personalised patterns and observations.",
      icon: "eye",
      type: "neutral",
    });
  }

  return insights;
}

const TYPE_META = {
  positive: { bg: "secondary", iconColor: "success", border: "success" },
  warning: { bg: "muted", iconColor: "warning", border: "warning" },
  neutral: { bg: "muted", iconColor: "mutedForeground", border: "border" },
  milestone: { bg: "secondary", iconColor: "accent", border: "accent" },
};

export default function InsightsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { analyses, feedbackLog, streaks, currentRoutine } = useApp();

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const insights = generateInsights(analyses, feedbackLog, streaks, currentRoutine);

  const feedbackCounts: Partial<Record<FeedbackFeeling, number>> = {};
  feedbackLog.forEach((f) =>
    f.feelings.forEach((feeling) => {
      feedbackCounts[feeling] = (feedbackCounts[feeling] ?? 0) + 1;
    })
  );
  const sortedFeelings = Object.entries(feedbackCounts).sort(([, a], [, b]) => b - a);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad + 16, paddingBottom: bottomPad + 100, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { color: colors.foreground }]}>Insights</Text>
      <Text style={[styles.pageSubtitle, { color: colors.mutedForeground }]}>
        Personalised observations based on your hair data
      </Text>

      {insights.map((insight) => {
        const meta = TYPE_META[insight.type];
        const iconColor = (colors as any)[meta.iconColor] as string;
        const borderColor = (colors as any)[meta.border] as string;
        const bgColor = (colors as any)[meta.bg] as string;

        return (
          <View
            key={insight.id}
            style={[
              styles.insightCard,
              {
                backgroundColor: colors.card,
                borderColor,
                borderLeftColor: iconColor,
              },
            ]}
          >
            <View style={[styles.insightIcon, { backgroundColor: bgColor }]}>
              <Feather
                name={insight.icon as keyof typeof Feather.glyphMap}
                size={18}
                color={iconColor}
              />
            </View>
            <View style={styles.insightBody}>
              <Text style={[styles.insightTitle, { color: colors.foreground }]}>
                {insight.title}
              </Text>
              <Text style={[styles.insightText, { color: colors.mutedForeground }]}>
                {insight.body}
              </Text>
            </View>
          </View>
        );
      })}

      {sortedFeelings.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Your Feedback Patterns
          </Text>
          <View style={[styles.feedbackCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.feedbackCaption, { color: colors.mutedForeground }]}>
              How you've felt after completing routines ({feedbackLog.length} entries)
            </Text>
            {sortedFeelings.slice(0, 6).map(([key, count]) => {
              const pct = Math.round((count / feedbackLog.length) * 100);
              const isPositive = !["no_change", "worse"].includes(key);
              return (
                <View key={key} style={styles.feedbackRow}>
                  <Text style={[styles.feedbackLabel, { color: colors.foreground, width: 100 }]}>
                    {FEELING_LABELS[key as FeedbackFeeling]}
                  </Text>
                  <View style={[styles.feedbackTrack, { backgroundColor: colors.muted }]}>
                    <View
                      style={[
                        styles.feedbackFill,
                        {
                          width: `${pct}%`,
                          backgroundColor: isPositive ? colors.success : colors.warning,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.feedbackPct, { color: colors.mutedForeground }]}>
                    {pct}%
                  </Text>
                </View>
              );
            })}
          </View>
        </>
      )}

      {analyses.length < 2 && (
        <TouchableOpacity
          style={[styles.ctaCard, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/analysis")}
        >
          <Feather name="camera" size={22} color={colors.primaryForeground} />
          <View style={styles.ctaText}>
            <Text style={[styles.ctaTitle, { color: colors.primaryForeground }]}>
              Start generating insights
            </Text>
            <Text style={[styles.ctaSubtitle, { color: colors.primaryForeground + "CC" }]}>
              Complete 2+ scans to unlock pattern recognition
            </Text>
          </View>
          <Feather name="arrow-right" size={18} color={colors.primaryForeground} />
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  pageTitle: { fontFamily: "Inter_700Bold", fontSize: 26, marginBottom: 4 },
  pageSubtitle: { fontFamily: "Inter_400Regular", fontSize: 14, marginBottom: 20 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 17, marginBottom: 12, marginTop: 8 },
  insightCard: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    borderLeftWidth: 4,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    alignItems: "flex-start",
  },
  insightIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  insightBody: { flex: 1 },
  insightTitle: { fontFamily: "Inter_700Bold", fontSize: 14, marginBottom: 4 },
  insightText: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19 },
  feedbackCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  feedbackCaption: { fontFamily: "Inter_400Regular", fontSize: 12, marginBottom: 14 },
  feedbackRow: { flexDirection: "row", alignItems: "center", marginBottom: 10, gap: 8 },
  feedbackLabel: { fontFamily: "Inter_500Medium", fontSize: 12 },
  feedbackTrack: { flex: 1, height: 6, borderRadius: 3, overflow: "hidden" },
  feedbackFill: { height: "100%", borderRadius: 3 },
  feedbackPct: { fontFamily: "Inter_500Medium", fontSize: 11, width: 32, textAlign: "right" },
  ctaCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    borderRadius: 16,
    gap: 12,
    marginTop: 8,
  },
  ctaText: { flex: 1 },
  ctaTitle: { fontFamily: "Inter_700Bold", fontSize: 15, marginBottom: 2 },
  ctaSubtitle: { fontFamily: "Inter_400Regular", fontSize: 12 },
});
