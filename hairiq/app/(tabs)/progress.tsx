import { router } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { AdvancedScoreBreakdown } from "@/components/AdvancedScoreBreakdown";
import { PhotoTimeline } from "@/components/PhotoTimeline";
import { ScoreHistoryChart } from "@/components/ScoreHistoryChart";
import { ScoreRing } from "@/components/ScoreRing";
import { useApp } from "@/context/AppContext";
import type { Milestone } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function getScoreLabel(score: number): string {
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 55) return "Fair";
  return "Needs Work";
}

function getDeltaLabel(entries: { date: string; score: number }[]): string {
  if (entries.length < 2) return "—";
  const delta = entries[entries.length - 1].score - entries[entries.length - 2].score;
  if (delta > 0) return `+${delta}`;
  if (delta < 0) return `${delta}`;
  return "±0";
}

const MILESTONE_COLORS: Record<Milestone["category"], string> = {
  scan: "#4A90A4",
  routine: "#2E7D52",
  score: "#C9A84C",
  streak: "#E05C4B",
};

export default function ProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { scoreHistory, analyses, latestScore, milestones, streaks } = useApp();

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const deltaStr = getDeltaLabel(scoreHistory);
  const deltaNum = scoreHistory.length >= 2
    ? scoreHistory[scoreHistory.length - 1].score - scoreHistory[scoreHistory.length - 2].score
    : 0;
  const deltaPositive = deltaNum >= 0;

  const avgScore = scoreHistory.length > 0
    ? Math.round(scoreHistory.reduce((a, b) => a + b.score, 0) / scoreHistory.length)
    : null;

  const latestAnalysis = analyses[0] ?? null;

  const totalCheckIns = streaks.totalCheckIns;
  const weeklyCompletions = streaks.weeklyCompletions;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad + 16, paddingBottom: bottomPad + 100, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { color: colors.foreground }]}>Progress</Text>
      <Text style={[styles.pageSubtitle, { color: colors.mutedForeground }]}>
        Track how your hair health evolves over time
      </Text>

      {latestScore !== null ? (
        <>
          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{latestScore}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Current</Text>
              <Text style={[styles.statSub, { color: colors.mutedForeground }]}>{getScoreLabel(latestScore)}</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.statValue, { color: deltaPositive ? colors.success : colors.destructive }]}>
                {deltaStr}
              </Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Change</Text>
              <Feather name={deltaPositive ? "trending-up" : "trending-down"} size={14} color={deltaPositive ? colors.success : colors.destructive} />
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.statValue, { color: colors.foreground }]}>{avgScore ?? "—"}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Average</Text>
              <Text style={[styles.statSub, { color: colors.mutedForeground }]}>All time</Text>
            </View>
          </View>

          <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Score History</Text>
            <ScoreHistoryChart data={scoreHistory} />
          </View>

          {latestAnalysis && <AdvancedScoreBreakdown analysis={latestAnalysis} />}

          <View style={[styles.streakCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Streaks & Activity</Text>
            <View style={styles.streakRow}>
              <View style={styles.streakItem}>
                <View style={[styles.streakIconWrap, { backgroundColor: "#FEF3C7" }]}>
                  <Feather name="zap" size={18} color="#D97706" />
                </View>
                <Text style={[styles.streakNum, { color: colors.foreground }]}>{streaks.checkInStreak}</Text>
                <Text style={[styles.streakLabel, { color: colors.mutedForeground }]}>Day Streak</Text>
              </View>
              <View style={[styles.streakDivider, { backgroundColor: colors.border }]} />
              <View style={styles.streakItem}>
                <View style={[styles.streakIconWrap, { backgroundColor: colors.secondary }]}>
                  <Feather name="repeat" size={18} color={colors.primary} />
                </View>
                <Text style={[styles.streakNum, { color: colors.foreground }]}>{weeklyCompletions}</Text>
                <Text style={[styles.streakLabel, { color: colors.mutedForeground }]}>Routines Done</Text>
              </View>
              <View style={[styles.streakDivider, { backgroundColor: colors.border }]} />
              <View style={styles.streakItem}>
                <View style={[styles.streakIconWrap, { backgroundColor: "#F3E8FF" }]}>
                  <Feather name="camera" size={18} color="#7C3AED" />
                </View>
                <Text style={[styles.streakNum, { color: colors.foreground }]}>{analyses.length}</Text>
                <Text style={[styles.streakLabel, { color: colors.mutedForeground }]}>Total Scans</Text>
              </View>
              <View style={[styles.streakDivider, { backgroundColor: colors.border }]} />
              <View style={styles.streakItem}>
                <View style={[styles.streakIconWrap, { backgroundColor: "#FEE2E2" }]}>
                  <Feather name="heart" size={18} color="#EF4444" />
                </View>
                <Text style={[styles.streakNum, { color: colors.foreground }]}>{totalCheckIns}</Text>
                <Text style={[styles.streakLabel, { color: colors.mutedForeground }]}>Check-ins</Text>
              </View>
            </View>
          </View>

          {milestones.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Milestones ({milestones.length})
              </Text>
              <View style={styles.milestonesGrid}>
                {milestones.map((m) => (
                  <View
                    key={m.id}
                    style={[
                      styles.milestoneChip,
                      {
                        backgroundColor: MILESTONE_COLORS[m.category] + "18",
                        borderColor: MILESTONE_COLORS[m.category] + "44",
                      },
                    ]}
                  >
                    <Feather
                      name={m.icon as keyof typeof Feather.glyphMap}
                      size={14}
                      color={MILESTONE_COLORS[m.category]}
                    />
                    <View>
                      <Text style={[styles.milestoneTitle, { color: colors.foreground }]}>{m.title}</Text>
                      <Text style={[styles.milestoneDate, { color: colors.mutedForeground }]}>
                        {new Date(m.achievedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </>
          )}

          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Photo Timeline</Text>
          <Text style={[styles.sectionSubtitle, { color: colors.mutedForeground }]}>
            Tap one photo to view it, or tap two to compare side-by-side
          </Text>
          <PhotoTimeline analyses={analyses} />

          <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 8 }]}>Past Analyses</Text>
          {analyses.map((a) => (
            <View key={a.id} style={[styles.analysisRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <ScoreRing score={a.score} size={60} strokeWidth={6} />
              <View style={styles.analysisInfo}>
                <Text style={[styles.analysisDate, { color: colors.foreground }]}>
                  {new Date(a.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                </Text>
                <Text style={[styles.analysisSummary, { color: colors.mutedForeground }]} numberOfLines={2}>{a.summary}</Text>
                <View style={styles.metricChips}>
                  {[
                    { label: "Scalp", val: a.scalpHealth },
                    { label: "Moisture", val: a.moisture },
                    { label: "Strength", val: a.hairStrength },
                  ].map((m) => (
                    <View key={m.label} style={[styles.chip, { backgroundColor: colors.muted }]}>
                      <Text style={[styles.chipText, { color: colors.mutedForeground }]}>{m.label} {m.val}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          ))}
        </>
      ) : (
        <View style={styles.emptyView}>
          <Feather name="trending-up" size={48} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No Data Yet</Text>
          <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
            Complete your first hair analysis to start tracking progress
          </Text>
          <TouchableOpacity style={[styles.ctaBtn, { backgroundColor: colors.primary }]} onPress={() => router.push("/analysis")}>
            <Feather name="camera" size={16} color={colors.primaryForeground} />
            <Text style={[styles.ctaBtnText, { color: colors.primaryForeground }]}>Start First Scan</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  pageTitle: { fontFamily: "Inter_700Bold", fontSize: 26, marginBottom: 4 },
  pageSubtitle: { fontFamily: "Inter_400Regular", fontSize: 14, marginBottom: 20 },
  statsRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  statCard: { flex: 1, padding: 12, borderRadius: 14, borderWidth: 1, alignItems: "center", gap: 2 },
  statValue: { fontFamily: "Inter_700Bold", fontSize: 18, textAlign: "center" },
  statLabel: { fontFamily: "Inter_500Medium", fontSize: 11 },
  statSub: { fontFamily: "Inter_400Regular", fontSize: 10 },
  chartCard: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  cardTitle: { fontFamily: "Inter_700Bold", fontSize: 15, marginBottom: 14 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 17, marginBottom: 6, marginTop: 8 },
  sectionSubtitle: { fontFamily: "Inter_400Regular", fontSize: 12, marginBottom: 12, lineHeight: 18 },
  streakCard: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  streakRow: { flexDirection: "row", alignItems: "center" },
  streakItem: { flex: 1, alignItems: "center", gap: 5 },
  streakIconWrap: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  streakNum: { fontFamily: "Inter_700Bold", fontSize: 20 },
  streakLabel: { fontFamily: "Inter_400Regular", fontSize: 10, textAlign: "center" },
  streakDivider: { width: 1, height: 60, marginHorizontal: 4 },
  milestonesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  milestoneChip: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1, gap: 8 },
  milestoneTitle: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
  milestoneDate: { fontFamily: "Inter_400Regular", fontSize: 10, marginTop: 1 },
  analysisRow: { flexDirection: "row", padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 10, gap: 12, alignItems: "center" },
  analysisInfo: { flex: 1 },
  analysisDate: { fontFamily: "Inter_600SemiBold", fontSize: 14, marginBottom: 3 },
  analysisSummary: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 17, marginBottom: 6 },
  metricChips: { flexDirection: "row", gap: 4, flexWrap: "wrap" },
  chip: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 20 },
  chipText: { fontFamily: "Inter_500Medium", fontSize: 10 },
  emptyView: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyTitle: { fontFamily: "Inter_700Bold", fontSize: 20 },
  emptySubtitle: { fontFamily: "Inter_400Regular", fontSize: 14, textAlign: "center", paddingHorizontal: 20 },
  ctaBtn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, gap: 6, marginTop: 8 },
  ctaBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
});
