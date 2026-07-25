import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from "react-native";

import type { Analysis, HairPhoto } from "@/context/AppContext";
import { useApp } from "@/context/AppContext";
import { ScoreRing } from "@/components/ScoreRing";
import { useColors } from "@/hooks/useColors";

const API_BASE = `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`;

interface PhotoWithBase64 {
  photo: HairPhoto;
  base64: string;
}

async function uploadToCloudinary(
  base64: string,
  apiBase: string
): Promise<{ secureUrl: string; publicId: string } | null> {
  try {
    const res = await fetch(`${apiBase}/upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ base64, mimeType: "image/jpeg" }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return { secureUrl: data.secureUrl, publicId: data.publicId };
  } catch {
    return null;
  }
}

async function callHairAnalysisAPI(
  photosWithBase64: PhotoWithBase64[],
  profile: ReturnType<typeof useApp>["profile"]
): Promise<Omit<Analysis, "id" | "date" | "photos">> {
  const body = {
    photos: photosWithBase64.map(({ photo, base64 }) => ({
      base64,
      type: photo.type,
    })),
    profile: profile
      ? {
          name: profile.name,
          hairType: profile.hairType,
          scalpType: profile.scalpType,
          concerns: profile.concerns,
        }
      : undefined,
  };

  const res = await fetch(`${API_BASE}/hair-analysis`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(err.error ?? `API error ${res.status}`);
  }

  return res.json();
}

function fallbackAnalysis(): Omit<Analysis, "id" | "date" | "photos"> {
  const base = 55 + Math.floor(Math.random() * 30);
  const rand = (offset: number) =>
    Math.min(100, Math.max(0, base + Math.floor(Math.random() * 20) + offset));
  return {
    score: base,
    scalpHealth: rand(-5),
    hairStrength: rand(-8),
    moisture: rand(-10),
    damage: rand(-3),
    consistency: Math.min(100, Math.max(10, base - 10 + Math.floor(Math.random() * 25))),
    summary:
      base >= 75
        ? "Your hair is in great shape! Keep up your current routine."
        : base >= 60
        ? "Your hair is moderately healthy. Focus on hydration and scalp care."
        : "Your hair needs some attention. Prioritise moisture and gentle handling.",
    recommendations:
      base >= 75
        ? ["Continue your current care routine", "Consider a weekly deep condition"]
        : base >= 60
        ? ["Increase moisture with a leave-in conditioner", "Reduce heat styling frequency"]
        : ["Start a protein treatment plan", "Use a scalp oil twice weekly"],
  };
}

type Stage = "choose" | "preview" | "analyzing" | "result";

const METRIC_LABELS: Record<string, string> = {
  scalpHealth: "Scalp",
  moisture: "Moisture",
  hairStrength: "Strength",
  damage: "Damage",
};

function scoreColor(score: number): string {
  if (score >= 75) return "#2E7D52";
  if (score >= 50) return "#C9A84C";
  return "#D64045";
}

export default function CaptureScreen() {
  const colors = useColors();
  const { profile, addAnalysis } = useApp();

  const [stage, setStage] = useState<Stage>("choose");
  const [photoWithBase64, setPhotoWithBase64] = useState<PhotoWithBase64 | null>(null);
  const [result, setResult] = useState<Analysis | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePhoto = async (source: "camera" | "library") => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    let asset: ImagePicker.ImagePickerAsset | null = null;

    if (source === "camera") {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return;
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.75,
        allowsEditing: true,
        aspect: [1, 1],
        base64: true,
      });
      if (!result.canceled) asset = result.assets[0];
    } else {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) return;
      const picked = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.75,
        allowsEditing: true,
        aspect: [1, 1],
        base64: true,
      });
      if (!picked.canceled) asset = picked.assets[0];
    }

    if (!asset) return;

    const photo: HairPhoto = {
      id: Date.now().toString(),
      uri: asset.uri,
      type: "overall",
      takenAt: new Date().toISOString(),
    };
    setPhotoWithBase64({ photo, base64: asset.base64 ?? "" });
    setStage("preview");
  };

  const runAnalysis = async () => {
    if (!photoWithBase64) return;
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setStage("analyzing");
    setErrorMsg(null);

    const [metricsResult, cloudinaryResult] = await Promise.allSettled([
      callHairAnalysisAPI([photoWithBase64], profile),
      uploadToCloudinary(photoWithBase64.base64, API_BASE),
    ]);

    let metrics: Omit<Analysis, "id" | "date" | "photos">;
    if (metricsResult.status === "fulfilled") {
      metrics = metricsResult.value;
    } else {
      console.warn("AI analysis failed, using fallback:", metricsResult.reason);
      setErrorMsg("AI unavailable — showing estimated results.");
      metrics = fallbackAnalysis();
    }

    const cloudinary =
      cloudinaryResult.status === "fulfilled" ? cloudinaryResult.value : null;

    const photo: HairPhoto = {
      ...photoWithBase64.photo,
      ...(cloudinary
        ? { cloudinaryUrl: cloudinary.secureUrl, cloudinaryPublicId: cloudinary.publicId }
        : {}),
    };

    const analysis: Analysis = {
      ...metrics,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 6),
      date: new Date().toISOString(),
      photos: [photo],
    };

    await addAnalysis(analysis);
    setResult(analysis);
    setStage("result");
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const reset = () => {
    setStage("choose");
    setPhotoWithBase64(null);
    setResult(null);
    setErrorMsg(null);
  };

  const goHome = () => {
    router.replace("/(tabs)/");
  };

  if (stage === "choose") {
    return (
      <LinearGradient colors={[colors.gradient1, colors.gradient2]} style={styles.fullGradient}>
        <SafeAreaView style={styles.flex}>
          <View style={styles.chooseContainer}>
            <View style={styles.chooseTop}>
              <View style={styles.scanIconWrap}>
                <Feather name="camera" size={40} color="#fff" />
              </View>
              <Text style={styles.chooseTitle}>Scan Your Hair</Text>
              <Text style={styles.chooseSubtitle}>
                Get an AI-powered hair health score with personalised recommendations in seconds
              </Text>
            </View>

            <View style={styles.chooseButtons}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handlePhoto("camera")}
                style={styles.chooseBtn}
              >
                <LinearGradient
                  colors={["rgba(255,255,255,0.22)", "rgba(255,255,255,0.1)"]}
                  style={styles.chooseBtnInner}
                >
                  <Feather name="camera" size={32} color="#fff" />
                  <Text style={styles.chooseBtnLabel}>Take Photo</Text>
                  <Text style={styles.chooseBtnSub}>Use your camera now</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handlePhoto("library")}
                style={styles.chooseBtn}
              >
                <LinearGradient
                  colors={["rgba(255,255,255,0.22)", "rgba(255,255,255,0.1)"]}
                  style={styles.chooseBtnInner}
                >
                  <Feather name="image" size={32} color="#fff" />
                  <Text style={styles.chooseBtnLabel}>Choose Photo</Text>
                  <Text style={styles.chooseBtnSub}>Pick from your library</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <View style={styles.tipRow}>
              <Feather name="info" size={13} color="rgba(255,255,255,0.7)" />
              <Text style={styles.tipText}>
                Best results: good lighting, hair down, close-up of scalp visible
              </Text>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (stage === "preview" && photoWithBase64) {
    return (
      <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]}>
        <View style={styles.previewContainer}>
          <Text style={[styles.previewTitle, { color: colors.foreground }]}>Looks good?</Text>
          <Text style={[styles.previewSub, { color: colors.mutedForeground }]}>
            Make sure your hair is clearly visible
          </Text>

          <Image
            source={{ uri: photoWithBase64.photo.uri }}
            style={styles.previewImage}
            resizeMode="cover"
          />

          <TouchableOpacity
            onPress={runAnalysis}
            activeOpacity={0.85}
            style={[styles.analyzeBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="zap" size={18} color="#fff" />
            <Text style={styles.analyzeBtnText}>Analyse Now</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={reset} style={styles.retakeBtn}>
            <Feather name="refresh-cw" size={14} color={colors.mutedForeground} />
            <Text style={[styles.retakeBtnText, { color: colors.mutedForeground }]}>
              Retake photo
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (stage === "analyzing") {
    return (
      <LinearGradient colors={[colors.gradient1, colors.gradient2]} style={styles.fullGradient}>
        <SafeAreaView style={styles.flex}>
          <View style={styles.analyzingContainer}>
            <ActivityIndicator size="large" color="#fff" />
            <Text style={styles.analyzingTitle}>Analysing your hair…</Text>
            <Text style={styles.analyzingSubtitle}>
              Our AI is examining texture, moisture, scalp health and more
            </Text>
            <View style={styles.analyzingDots}>
              {["Scanning texture", "Checking moisture", "Scoring scalp health"].map((label) => (
                <View key={label} style={styles.analyzingDot}>
                  <Feather name="check" size={12} color="rgba(255,255,255,0.5)" />
                  <Text style={styles.analyzingDotText}>{label}</Text>
                </View>
              ))}
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (stage === "result" && result) {
    const metrics = [
      { key: "scalpHealth", value: result.scalpHealth },
      { key: "moisture", value: result.moisture },
      { key: "hairStrength", value: result.hairStrength },
      { key: "damage", value: result.damage },
    ];

    return (
      <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]}>
        <View style={styles.resultContainer}>
          <Text style={[styles.resultHeading, { color: colors.foreground }]}>
            Your Hair Score
          </Text>

          {errorMsg && (
            <View style={[styles.errorBanner, { backgroundColor: "#FEF3C7", borderColor: "#FDE68A" }]}>
              <Feather name="alert-triangle" size={13} color="#D97706" />
              <Text style={styles.errorBannerText}>{errorMsg}</Text>
            </View>
          )}

          <View style={styles.resultScoreWrap}>
            <ScoreRing score={result.score} size={140} />
          </View>

          <Text style={[styles.resultSummary, { color: colors.mutedForeground }]}>
            {result.summary}
          </Text>

          <View style={styles.metricsGrid}>
            {metrics.map((m) => (
              <View key={m.key} style={[styles.metricCell, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.metricValue, { color: scoreColor(m.value) }]}>{m.value}</Text>
                <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>
                  {METRIC_LABELS[m.key]}
                </Text>
                <View style={[styles.metricBar, { backgroundColor: colors.muted }]}>
                  <View
                    style={[
                      styles.metricFill,
                      { width: `${m.value}%` as any, backgroundColor: scoreColor(m.value) },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>

          {result.recommendations.length > 0 && (
            <View style={[styles.recsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.recsTitle, { color: colors.foreground }]}>Top Recommendations</Text>
              {result.recommendations.slice(0, 3).map((rec, i) => (
                <View key={i} style={styles.recRow}>
                  <Feather name="check-circle" size={14} color={colors.primary} />
                  <Text style={[styles.recText, { color: colors.mutedForeground }]}>{rec}</Text>
                </View>
              ))}
            </View>
          )}

          <TouchableOpacity
            onPress={goHome}
            activeOpacity={0.85}
            style={[styles.doneBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.doneBtnText}>Done — View Dashboard</Text>
            <Feather name="arrow-right" size={18} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity onPress={reset} style={styles.retakeBtn}>
            <Feather name="refresh-cw" size={14} color={colors.mutedForeground} />
            <Text style={[styles.retakeBtnText, { color: colors.mutedForeground }]}>
              Scan again
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fullGradient: { flex: 1 },

  chooseContainer: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "space-between",
    paddingBottom: 40,
  },
  chooseTop: {
    alignItems: "center",
    marginTop: 48,
  },
  scanIconWrap: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  chooseTitle: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    marginBottom: 10,
    textAlign: "center",
  },
  chooseSubtitle: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.8)",
    textAlign: "center",
    lineHeight: 23,
    paddingHorizontal: 10,
  },
  chooseButtons: {
    flexDirection: "row",
    gap: 14,
  },
  chooseBtn: {
    flex: 1,
    borderRadius: 20,
    overflow: "hidden",
  },
  chooseBtnInner: {
    padding: 22,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    borderRadius: 20,
  },
  chooseBtnLabel: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  chooseBtnSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
  },
  tipRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    paddingHorizontal: 8,
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.65)",
    lineHeight: 18,
  },

  previewContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    alignItems: "center",
  },
  previewTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    marginBottom: 6,
  },
  previewSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginBottom: 24,
  },
  previewImage: {
    width: 260,
    height: 260,
    borderRadius: 20,
    marginBottom: 28,
  },
  analyzeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 36,
    borderRadius: 16,
    marginBottom: 16,
  },
  analyzeBtnText: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  retakeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
  },
  retakeBtnText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },

  analyzingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 16,
  },
  analyzingTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    textAlign: "center",
  },
  analyzingSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
    textAlign: "center",
    lineHeight: 22,
  },
  analyzingDots: {
    gap: 10,
    marginTop: 16,
    alignSelf: "stretch",
    paddingHorizontal: 16,
  },
  analyzingDot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  analyzingDotText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.6)",
  },

  resultContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  resultHeading: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    marginBottom: 12,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 12,
  },
  errorBannerText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#92400E",
    flex: 1,
  },
  resultScoreWrap: {
    alignItems: "center",
    marginBottom: 16,
  },
  resultSummary: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  metricCell: {
    width: "47%",
    padding: 12,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  metricValue: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginBottom: 8,
  },
  metricBar: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  metricFill: {
    height: "100%",
    borderRadius: 2,
  },
  recsCard: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    marginBottom: 16,
    gap: 10,
  },
  recsTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  recRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  recText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  doneBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  doneBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
});
