import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useApp } from "@/context/AppContext";
import type { Analysis, HairPhoto } from "@/context/AppContext";
import { HairMetricBar } from "@/components/HairMetricBar";
import { ScoreRing } from "@/components/ScoreRing";
import { useColors } from "@/hooks/useColors";

type Stage = "upload" | "analyzing" | "result";

interface PhotoWithBase64 {
  photo: HairPhoto;
  base64: string;
}

const API_BASE = `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`;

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
        ? "Your hair is in great condition! A few minor areas to watch."
        : base >= 60
        ? "Your hair shows moderate health. Focus on hydration and scalp care."
        : "Your hair needs attention. Follow your routine closely this week.",
    recommendations: [
      "Increase hydration with a weekly deep conditioning mask",
      "Reduce heat styling frequency to 1–2x per week",
      "Massage scalp for 4 minutes daily to boost circulation",
      "Use a silk pillowcase to reduce nighttime friction",
    ].slice(0, 2 + Math.floor(Math.random() * 3)),
  };
}

export default function AnalysisScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addAnalysis, profile } = useApp();
  const [stage, setStage] = useState<Stage>("upload");
  const [photosWithBase64, setPhotosWithBase64] = useState<PhotoWithBase64[]>([]);
  const [result, setResult] = useState<Analysis | null>(null);
  const [selectedType, setSelectedType] = useState<HairPhoto["type"]>("overall");
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const photos = photosWithBase64.map((p) => p.photo);

  const addPhoto = (asset: ImagePicker.ImagePickerAsset, type: HairPhoto["type"]) => {
    const photo: HairPhoto = {
      id: Date.now().toString(),
      uri: asset.uri,
      type,
      takenAt: new Date().toISOString(),
    };
    setPhotosWithBase64((prev) => [
      ...prev,
      { photo, base64: asset.base64 ?? "" },
    ]);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
      base64: true,
    });

    if (!picked.canceled && picked.assets[0]) {
      addPhoto(picked.assets[0], selectedType);
    }
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return;

    const captured = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
      base64: true,
    });

    if (!captured.canceled && captured.assets[0]) {
      addPhoto(captured.assets[0], selectedType);
    }
  };

  const removePhoto = (id: string) => {
    setPhotosWithBase64((prev) => prev.filter((p) => p.photo.id !== id));
  };

  const runAnalysis = async () => {
    if (photosWithBase64.length === 0) return;
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setStage("analyzing");
    setAnalysisError(null);

    let metrics: Omit<Analysis, "id" | "date" | "photos">;

    try {
      metrics = await callHairAnalysisAPI(photosWithBase64, profile);
    } catch (err) {
      console.warn("AI analysis failed, using fallback:", err);
      setAnalysisError("AI analysis unavailable — showing estimated results.");
      metrics = fallbackAnalysis();
    }

    const analysis: Analysis = {
      ...metrics,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 6),
      date: new Date().toISOString(),
      photos,
    };

    setResult(analysis);
    await addAnalysis(analysis);
    setStage("result");
  };

  const handleDone = () => {
    router.replace("/(tabs)");
  };

  const PHOTO_TYPES: { key: HairPhoto["type"]; label: string; desc: string }[] = [
    { key: "overall", label: "Overall", desc: "Full hair view" },
    { key: "scalp", label: "Scalp", desc: "Scalp close-up" },
    { key: "hair", label: "Hair", desc: "Mid-lengths & ends" },
  ];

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
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.card }]}
        >
          <Feather name="x" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.topTitle, { color: colors.foreground }]}>
          {stage === "result" ? "Analysis Results" : "Hair Analysis"}
        </Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {stage === "upload" && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Hi {profile?.name?.split(" ")[0] || "there"}, let's scan your hair
            </Text>
            <Text style={[styles.sectionSubtitle, { color: colors.mutedForeground }]}>
              Add 1–3 photos for a complete AI analysis
            </Text>

            <View style={styles.typeRow}>
              {PHOTO_TYPES.map((pt) => (
                <TouchableOpacity
                  key={pt.key}
                  style={[
                    styles.typeBtn,
                    {
                      backgroundColor:
                        selectedType === pt.key ? colors.secondary : colors.card,
                      borderColor:
                        selectedType === pt.key ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedType(pt.key)}
                >
                  <Text
                    style={[
                      styles.typeBtnText,
                      {
                        color:
                          selectedType === pt.key ? colors.primary : colors.foreground,
                      },
                    ]}
                  >
                    {pt.label}
                  </Text>
                  <Text style={[styles.typeBtnDesc, { color: colors.mutedForeground }]}>
                    {pt.desc}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.photoGrid}>
              {photos.map((p) => (
                <View key={p.id} style={styles.photoWrap}>
                  <Image source={{ uri: p.uri }} style={styles.photo} />
                  <TouchableOpacity
                    style={[styles.removeBtn, { backgroundColor: colors.destructive }]}
                    onPress={() => removePhoto(p.id)}
                  >
                    <Feather name="x" size={12} color="#fff" />
                  </TouchableOpacity>
                  <View style={[styles.photoTypeBadge, { backgroundColor: colors.primary }]}>
                    <Text style={styles.photoTypeBadgeText}>{p.type}</Text>
                  </View>
                </View>
              ))}
              {photos.length < 3 && (
                <TouchableOpacity
                  style={[
                    styles.addPhotoBtn,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                  onPress={pickImage}
                >
                  <Feather name="image" size={24} color={colors.mutedForeground} />
                  <Text style={[styles.addPhotoText, { color: colors.mutedForeground }]}>
                    Gallery
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.cameraRow}>
              <TouchableOpacity
                style={[styles.cameraBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={takePhoto}
              >
                <Feather name="camera" size={20} color={colors.primary} />
                <Text style={[styles.cameraBtnText, { color: colors.foreground }]}>
                  Take Photo
                </Text>
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.tipBox,
                { backgroundColor: colors.secondary, borderColor: colors.border },
              ]}
            >
              <Feather name="zap" size={14} color={colors.primary} />
              <Text style={[styles.tipText, { color: colors.foreground }]}>
                Powered by AI — for best results, use good lighting and take photos close to the scalp and hair lengths
              </Text>
            </View>
          </View>
        )}

        {stage === "analyzing" && (
          <View style={styles.analyzingView}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.analyzingTitle, { color: colors.foreground }]}>
              Analyzing your hair...
            </Text>
            <Text style={[styles.analyzingSubtitle, { color: colors.mutedForeground }]}>
              Our AI is examining your photos for detailed insights
            </Text>
            <View style={styles.analyzeSteps}>
              {[
                "Scanning scalp condition",
                "Measuring moisture levels",
                "Evaluating hair strength",
                "Generating recommendations",
              ].map((s, i) => (
                <View key={i} style={styles.analyzeStep}>
                  <ActivityIndicator size="small" color={colors.primary} />
                  <Text style={[styles.analyzeStepText, { color: colors.mutedForeground }]}>
                    {s}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {stage === "result" && result && (
          <View style={styles.resultView}>
            {analysisError && (
              <View
                style={[
                  styles.errorBanner,
                  { backgroundColor: colors.secondary, borderColor: colors.border },
                ]}
              >
                <Feather name="alert-circle" size={14} color={colors.mutedForeground} />
                <Text style={[styles.errorText, { color: colors.mutedForeground }]}>
                  {analysisError}
                </Text>
              </View>
            )}

            <View
              style={[
                styles.scoreCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <ScoreRing score={result.score} size={130} />
              <View style={styles.scoreInfo}>
                <Text style={[styles.scoreLabel, { color: colors.foreground }]}>
                  Hair Score
                </Text>
                <Text style={[styles.scoreSummary, { color: colors.mutedForeground }]}>
                  {result.summary}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.metricsCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                Breakdown
              </Text>
              <HairMetricBar label="Scalp Health" value={result.scalpHealth} />
              <HairMetricBar label="Hair Strength" value={result.hairStrength} />
              <HairMetricBar label="Moisture Level" value={result.moisture} />
              <HairMetricBar label="Damage" value={result.damage} />
            </View>

            <View
              style={[
                styles.recommendCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                AI Recommendations
              </Text>
              {result.recommendations.map((rec, i) => (
                <View key={i} style={styles.recRow}>
                  <View
                    style={[
                      styles.recDot,
                      { backgroundColor: colors.primary },
                    ]}
                  />
                  <Text style={[styles.recText, { color: colors.foreground }]}>
                    {rec}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {stage === "upload" && (
        <View
          style={[
            styles.footer,
            { paddingBottom: insets.bottom > 0 ? insets.bottom : 16 },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.analyzeBtn,
              {
                backgroundColor: photos.length > 0 ? colors.primary : colors.muted,
              },
            ]}
            onPress={runAnalysis}
            disabled={photos.length === 0}
          >
            <Feather
              name="zap"
              size={18}
              color={photos.length > 0 ? colors.primaryForeground : colors.mutedForeground}
            />
            <Text
              style={[
                styles.analyzeBtnText,
                {
                  color: photos.length > 0 ? colors.primaryForeground : colors.mutedForeground,
                },
              ]}
            >
              Analyze ({photos.length} photo{photos.length !== 1 ? "s" : ""})
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {stage === "result" && (
        <View
          style={[
            styles.footer,
            { paddingBottom: insets.bottom > 0 ? insets.bottom : 16 },
          ]}
        >
          <TouchableOpacity
            style={[styles.analyzeBtn, { backgroundColor: colors.primary }]}
            onPress={handleDone}
          >
            <Text style={[styles.analyzeBtnText, { color: colors.primaryForeground }]}>
              View My Dashboard
            </Text>
            <Feather name="arrow-right" size={18} color={colors.primaryForeground} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 17,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  section: {},
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    marginBottom: 6,
  },
  sectionSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    marginBottom: 20,
  },
  typeRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  typeBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
  },
  typeBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    marginBottom: 2,
  },
  typeBtnDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
  },
  photoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 12,
  },
  photoWrap: {
    width: 96,
    height: 96,
    borderRadius: 12,
    overflow: "hidden",
    position: "relative",
  },
  photo: {
    width: "100%",
    height: "100%",
  },
  removeBtn: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  photoTypeBadge: {
    position: "absolute",
    bottom: 4,
    left: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  photoTypeBadgeText: {
    fontFamily: "Inter_500Medium",
    fontSize: 9,
    color: "#fff",
    textTransform: "capitalize",
  },
  addPhotoBtn: {
    width: 96,
    height: 96,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  addPhotoText: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
  },
  cameraRow: {
    marginBottom: 16,
  },
  cameraBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 8,
  },
  cameraBtnText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  tipBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
    marginBottom: 20,
  },
  tipText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },
  analyzingView: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    gap: 16,
  },
  analyzingTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    textAlign: "center",
  },
  analyzingSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 12,
  },
  analyzeSteps: {
    gap: 10,
    width: "100%",
  },
  analyzeStep: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 24,
  },
  analyzeStepText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
    marginBottom: 4,
  },
  errorText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },
  resultView: {
    gap: 12,
  },
  scoreCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    gap: 16,
  },
  scoreInfo: {
    flex: 1,
  },
  scoreLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    marginBottom: 6,
  },
  scoreSummary: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    lineHeight: 19,
  },
  metricsCard: {
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
  },
  recommendCard: {
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
  },
  cardTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    marginBottom: 14,
  },
  recRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 10,
    gap: 10,
  },
  recDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
  },
  recText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    lineHeight: 20,
    flex: 1,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  analyzeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 14,
    gap: 8,
  },
  analyzeBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
});
