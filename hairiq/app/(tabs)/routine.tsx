import React, { useState } from "react";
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
import { FeedbackModal } from "@/components/FeedbackModal";
import { RoutineStepCard } from "@/components/RoutineStepCard";
import { useApp } from "@/context/AppContext";
import type { FeedbackEntry } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function RoutineScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { currentRoutine, updateRoutineStep, profile, submitFeedback, markRoutineFeedbackSubmitted } = useApp();
  const [feedbackVisible, setFeedbackVisible] = useState(false);

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  if (!currentRoutine) {
    return (
      <View style={[styles.empty, { backgroundColor: colors.background, paddingTop: topPad + 40 }]}>
        <Feather name="list" size={40} color={colors.mutedForeground} />
        <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No Routine Yet</Text>
        <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
          Complete your profile to get a personalized routine
        </Text>
      </View>
    );
  }

  const dailySteps = currentRoutine.steps.filter((s) => s.frequency === "daily");
  const weeklySteps = currentRoutine.steps.filter((s) => s.frequency === "weekly");
  const biweeklySteps = currentRoutine.steps.filter((s) => s.frequency === "biweekly");

  const weekStart = new Date(currentRoutine.weekStart);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  const weekLabel = `${weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${weekEnd.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;

  const allDone = currentRoutine.completionRate === 100;
  const canFeedback = allDone && !currentRoutine.feedbackSubmitted;

  const handleFeedbackSubmit = async (entry: FeedbackEntry) => {
    await submitFeedback(entry);
    await markRoutineFeedbackSubmitted();
    setFeedbackVisible(false);
  };

  return (
    <>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{ paddingTop: topPad + 16, paddingBottom: bottomPad + 100, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Weekly Routine</Text>
        <Text style={[styles.weekLabel, { color: colors.mutedForeground }]}>{weekLabel}</Text>

        <View style={[styles.progressCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.progressRow}>
            <View>
              <Text style={[styles.progressValue, { color: colors.primary }]}>{currentRoutine.completionRate}%</Text>
              <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>Completed this week</Text>
            </View>
            <View style={styles.progressRight}>
              <Text style={[styles.progressSteps, { color: colors.foreground }]}>
                {currentRoutine.steps.filter((s) => s.completed).length}/{currentRoutine.steps.length}
              </Text>
              <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>Steps done</Text>
            </View>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
            <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${currentRoutine.completionRate}%` }]} />
          </View>
        </View>

        {canFeedback && (
          <TouchableOpacity
            style={[styles.feedbackBanner, { backgroundColor: colors.secondary, borderColor: colors.primary }]}
            onPress={() => setFeedbackVisible(true)}
          >
            <View style={[styles.feedbackBannerIcon, { backgroundColor: colors.primary }]}>
              <Feather name="smile" size={16} color={colors.primaryForeground} />
            </View>
            <View style={styles.feedbackBannerText}>
              <Text style={[styles.feedbackBannerTitle, { color: colors.foreground }]}>
                Routine complete! How's your hair?
              </Text>
              <Text style={[styles.feedbackBannerSubtitle, { color: colors.mutedForeground }]}>
                Log how your hair felt this week
              </Text>
            </View>
            <Feather name="chevron-right" size={16} color={colors.primary} />
          </TouchableOpacity>
        )}

        {currentRoutine.feedbackSubmitted && allDone && (
          <View style={[styles.doneBanner, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
            <Feather name="check-circle" size={16} color={colors.success} />
            <Text style={[styles.doneBannerText, { color: colors.success }]}>
              Great week! Feedback logged. New routine starts Sunday.
            </Text>
          </View>
        )}

        {dailySteps.length > 0 && (
          <View style={styles.group}>
            <View style={styles.groupHeader}>
              <View style={[styles.groupDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.groupTitle, { color: colors.foreground }]}>Daily</Text>
            </View>
            {dailySteps.map((step) => (
              <RoutineStepCard key={step.id} step={step} onToggle={updateRoutineStep} />
            ))}
          </View>
        )}

        {weeklySteps.length > 0 && (
          <View style={styles.group}>
            <View style={styles.groupHeader}>
              <View style={[styles.groupDot, { backgroundColor: colors.accent }]} />
              <Text style={[styles.groupTitle, { color: colors.foreground }]}>Weekly</Text>
            </View>
            {weeklySteps.map((step) => (
              <RoutineStepCard key={step.id} step={step} onToggle={updateRoutineStep} />
            ))}
          </View>
        )}

        {biweeklySteps.length > 0 && (
          <View style={styles.group}>
            <View style={styles.groupHeader}>
              <View style={[styles.groupDot, { backgroundColor: colors.info }]} />
              <Text style={[styles.groupTitle, { color: colors.foreground }]}>Every 2 Weeks</Text>
            </View>
            {biweeklySteps.map((step) => (
              <RoutineStepCard key={step.id} step={step} onToggle={updateRoutineStep} />
            ))}
          </View>
        )}

        {profile?.hairType && (
          <View style={[styles.tipCard, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
            <Feather name="info" size={14} color={colors.primary} />
            <Text style={[styles.tipText, { color: colors.foreground }]}>
              Routine tailored for <Text style={{ fontFamily: "Inter_600SemiBold" }}>{profile.hairType}</Text> hair with focus on{" "}
              <Text style={{ fontFamily: "Inter_600SemiBold" }}>{profile.concerns.slice(0, 2).join(", ")}</Text>
            </Text>
          </View>
        )}
      </ScrollView>

      <FeedbackModal
        visible={feedbackVisible}
        routineId={currentRoutine.id}
        onSubmit={handleFeedbackSubmit}
        onDismiss={() => setFeedbackVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40, gap: 12 },
  emptyTitle: { fontFamily: "Inter_700Bold", fontSize: 20 },
  emptySubtitle: { fontFamily: "Inter_400Regular", fontSize: 14, textAlign: "center" },
  pageTitle: { fontFamily: "Inter_700Bold", fontSize: 26, marginBottom: 4 },
  weekLabel: { fontFamily: "Inter_400Regular", fontSize: 13, marginBottom: 18 },
  progressCard: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 16 },
  progressRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  progressValue: { fontFamily: "Inter_700Bold", fontSize: 28 },
  progressLabel: { fontFamily: "Inter_400Regular", fontSize: 12 },
  progressRight: { alignItems: "flex-end" },
  progressSteps: { fontFamily: "Inter_700Bold", fontSize: 22 },
  progressTrack: { height: 6, borderRadius: 3, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3 },
  feedbackBanner: { flexDirection: "row", alignItems: "center", padding: 14, borderRadius: 14, borderWidth: 1.5, marginBottom: 18, gap: 10 },
  feedbackBannerIcon: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  feedbackBannerText: { flex: 1 },
  feedbackBannerTitle: { fontFamily: "Inter_600SemiBold", fontSize: 14, marginBottom: 2 },
  feedbackBannerSubtitle: { fontFamily: "Inter_400Regular", fontSize: 12 },
  doneBanner: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 16, gap: 8 },
  doneBannerText: { fontFamily: "Inter_500Medium", fontSize: 13, flex: 1 },
  group: { marginBottom: 20 },
  groupHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  groupDot: { width: 8, height: 8, borderRadius: 4 },
  groupTitle: { fontFamily: "Inter_700Bold", fontSize: 15 },
  tipCard: { flexDirection: "row", alignItems: "flex-start", padding: 14, borderRadius: 12, borderWidth: 1, gap: 8, marginTop: 4 },
  tipText: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19, flex: 1 },
});
