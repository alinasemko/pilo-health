import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useApp } from "@/context/AppContext";
import type { HairConcern, HairType, UserProfile } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const piloLogo = require("../assets/images/pilo-logo-transparent.png");

const HAIR_TYPES: { key: HairType; label: string; desc: string }[] = [
  { key: "straight", label: "Straight", desc: "Falls flat, no natural curl" },
  { key: "wavy", label: "Wavy", desc: "S-shaped waves" },
  { key: "curly", label: "Curly", desc: "Defined ringlets or spirals" },
  { key: "coily", label: "Coily", desc: "Tight coils or zig-zag pattern" },
  { key: "bald", label: "No hair / Bald", desc: "Little to no hair, scalp focused care" },
];

const SCALP_TYPES: { key: UserProfile["scalpType"]; label: string }[] = [
  { key: "normal", label: "Balanced" },
  { key: "oily", label: "Oily" },
  { key: "dry", label: "Dry" },
  { key: "combination", label: "Combination" },
];

const CONCERNS: { key: HairConcern; label: string; icon: string }[] = [
  { key: "dryness", label: "Dryness", icon: "sun" },
  { key: "oiliness", label: "Oiliness", icon: "droplet" },
  { key: "hairloss", label: "Hair Loss", icon: "wind" },
  { key: "dandruff", label: "Dandruff", icon: "alert-circle" },
  { key: "frizz", label: "Frizz", icon: "zap" },
  { key: "damage", label: "Damage", icon: "scissors" },
  { key: "thinning", label: "Thinning", icon: "minimize-2" },
  { key: "growth", label: "Growth", icon: "trending-up" },
];

const STEPS = ["name", "hairType", "scalpType", "concerns"] as const;
type Step = (typeof STEPS)[number];

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { saveProfile } = useApp();

  const [step, setStep] = useState<Step>("name");
  const [name, setName] = useState("");
  const [hairType, setHairType] = useState<HairType | null>(null);
  const [scalpType, setScalpType] = useState<UserProfile["scalpType"] | null>(null);
  const [concerns, setConcerns] = useState<HairConcern[]>([]);

  const stepIndex = STEPS.indexOf(step);
  const progress = ((stepIndex + 1) / STEPS.length) * 100;

  const canContinue = () => {
    if (step === "name") return name.trim().length > 0;
    if (step === "hairType") return hairType !== null;
    if (step === "scalpType") return scalpType !== null;
    if (step === "concerns") return concerns.length > 0;
    return false;
  };

  const handleNext = async () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step === "concerns") {
      await saveProfile({
        name: name.trim(),
        hairType: hairType!,
        scalpType: scalpType!,
        concerns,
        onboardingComplete: true,
      });
      router.replace("/(tabs)");
      return;
    }
    const nextIdx = stepIndex + 1;
    setStep(STEPS[nextIdx]);
  };

  const handleBack = () => {
    if (stepIndex === 0) return;
    setStep(STEPS[stepIndex - 1]);
  };

  const toggleConcern = (key: HairConcern) => {
    if (Platform.OS !== "web") Haptics.selectionAsync();
    setConcerns((prev) =>
      prev.includes(key) ? prev.filter((c) => c !== key) : [...prev, key]
    );
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0),
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0),
        },
      ]}
    >
      <View style={styles.logoWrap}>
        <Image
          source={piloLogo}
          style={styles.onboardingLogo}
          tintColor={colors.foreground}
          resizeMode="contain"
        />
      </View>

      <View style={styles.header}>
        {stepIndex > 0 ? (
          <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 38 }} />
        )}
        <View style={[styles.progressBar, { backgroundColor: colors.muted }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: colors.primary,
                width: `${progress}%`,
              },
            ]}
          />
        </View>
        <Text style={[styles.stepCount, { color: colors.mutedForeground }]}>
          {stepIndex + 1}/{STEPS.length}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {step === "name" && (
          <View style={styles.stepView}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              What should we call you?
            </Text>
            <Text style={[styles.stepSubtitle, { color: colors.mutedForeground }]}>
              Your name helps personalize your hair care journey
            </Text>
            <TextInput
              style={[
                styles.textInput,
                {
                  backgroundColor: colors.card,
                  borderColor: name.length > 0 ? colors.primary : colors.border,
                  color: colors.foreground,
                },
              ]}
              placeholder="Your name"
              placeholderTextColor={colors.mutedForeground}
              value={name}
              onChangeText={setName}
              autoFocus
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={canContinue() ? handleNext : undefined}
            />
          </View>
        )}

        {step === "hairType" && (
          <View style={styles.stepView}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              What's your hair type?
            </Text>
            <Text style={[styles.stepSubtitle, { color: colors.mutedForeground }]}>
              This helps us tailor your routine and analysis
            </Text>
            {HAIR_TYPES.map((ht) => (
              <TouchableOpacity
                key={ht.key}
                style={[
                  styles.optionCard,
                  {
                    backgroundColor: hairType === ht.key ? colors.secondary : colors.card,
                    borderColor: hairType === ht.key ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => {
                  if (Platform.OS !== "web") Haptics.selectionAsync();
                  setHairType(ht.key);
                }}
              >
                <View style={styles.optionText}>
                  <Text
                    style={[
                      styles.optionLabel,
                      { color: hairType === ht.key ? colors.primary : colors.foreground },
                    ]}
                  >
                    {ht.label}
                  </Text>
                  <Text style={[styles.optionDesc, { color: colors.mutedForeground }]}>
                    {ht.desc}
                  </Text>
                </View>
                {hairType === ht.key && (
                  <View
                    style={[
                      styles.checkIcon,
                      { backgroundColor: colors.primary },
                    ]}
                  >
                    <Feather name="check" size={14} color={colors.primaryForeground} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {step === "scalpType" && (
          <View style={styles.stepView}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              How would you describe your scalp?
            </Text>
            <Text style={[styles.stepSubtitle, { color: colors.mutedForeground }]}>
              Scalp health is key to great hair
            </Text>
            <View style={styles.grid}>
              {SCALP_TYPES.map((st) => (
                <TouchableOpacity
                  key={st.key}
                  style={[
                    styles.gridItem,
                    {
                      backgroundColor: scalpType === st.key ? colors.secondary : colors.card,
                      borderColor: scalpType === st.key ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => {
                    if (Platform.OS !== "web") Haptics.selectionAsync();
                    setScalpType(st.key);
                  }}
                >
                  <Text
                    style={[
                      styles.gridLabel,
                      { color: scalpType === st.key ? colors.primary : colors.foreground },
                    ]}
                  >
                    {st.label}
                  </Text>
                  {scalpType === st.key && (
                    <Feather name="check" size={14} color={colors.primary} style={{ marginTop: 4 }} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {step === "concerns" && (
          <View style={styles.stepView}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              What are your hair concerns?
            </Text>
            <Text style={[styles.stepSubtitle, { color: colors.mutedForeground }]}>
              Select all that apply — your routine is built around these
            </Text>
            <View style={styles.concernsGrid}>
              {CONCERNS.map((c) => {
                const selected = concerns.includes(c.key);
                return (
                  <TouchableOpacity
                    key={c.key}
                    style={[
                      styles.concernItem,
                      {
                        backgroundColor: selected ? colors.secondary : colors.card,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => toggleConcern(c.key)}
                  >
                    <Feather
                      name={c.icon as keyof typeof Feather.glyphMap}
                      size={20}
                      color={selected ? colors.primary : colors.mutedForeground}
                    />
                    <Text
                      style={[
                        styles.concernLabel,
                        { color: selected ? colors.primary : colors.foreground },
                      ]}
                    >
                      {c.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: insets.bottom > 0 ? insets.bottom : 16 },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.nextBtn,
            {
              backgroundColor: canContinue() ? colors.primary : colors.muted,
            },
          ]}
          onPress={handleNext}
          disabled={!canContinue()}
        >
          <Text
            style={[
              styles.nextBtnText,
              {
                color: canContinue() ? colors.primaryForeground : colors.mutedForeground,
              },
            ]}
          >
            {step === "concerns" ? "Start My Journey" : "Continue"}
          </Text>
          <Feather
            name={step === "concerns" ? "check" : "arrow-right"}
            size={18}
            color={canContinue() ? colors.primaryForeground : colors.mutedForeground}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  logoWrap: {
    alignItems: "center",
    paddingTop: 8,
    paddingBottom: 4,
  },
  onboardingLogo: {
    width: 100,
    height: 38,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  stepCount: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    width: 38,
    textAlign: "right",
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  stepView: {
    paddingTop: 8,
  },
  stepTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    lineHeight: 34,
    marginBottom: 8,
  },
  stepSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 28,
  },
  textInput: {
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 16,
    fontSize: 18,
    fontFamily: "Inter_400Regular",
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 10,
  },
  optionText: {
    flex: 1,
  },
  optionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    marginBottom: 2,
  },
  optionDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  checkIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  gridItem: {
    width: "47%",
    padding: 18,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
  },
  gridLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  concernsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  concernItem: {
    width: "47%",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
    gap: 8,
  },
  concernLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    textAlign: "center",
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  nextBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 14,
    gap: 8,
  },
  nextBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
});
