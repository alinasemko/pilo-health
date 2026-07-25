import * as WebBrowser from "expo-web-browser";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import React, { useCallback, useMemo, useState } from "react";
import {
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type VideoCategory = "scalp" | "moisture" | "strength" | "technique" | "growth";
type FilterKey = "all" | "foryou" | "scalp" | "moisture" | "strength" | "technique" | "saved";

interface VideoGuide {
  id: string;
  title: string;
  description: string;
  duration: string;
  instructor: string;
  instructorTitle: string;
  category: VideoCategory;
  techniqueLabel: string;
  youtubeId: string;
  views: string;
  targetMetrics: string[];
  forHairTypes: string[];
  trending: boolean;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  steps: string[];
  tips: string[];
  gradientColors: [string, string, string?];
}

const VIDEOS: VideoGuide[] = [
  {
    id: "v1",
    title: "5-Minute Scalp Massage for Hair Growth",
    description: "A proven daily scalp massage technique that boosts blood circulation to follicles, stimulating faster, stronger growth.",
    duration: "5:24",
    instructor: "Dr. Kari Williams",
    instructorTitle: "Trichologist",
    category: "scalp",
    techniqueLabel: "Scalp Massage",
    youtubeId: "IjuYaVOFhZo",
    views: "482K",
    targetMetrics: ["scalpHealth"],
    forHairTypes: ["straight", "wavy", "curly", "coily"],
    trending: true,
    difficulty: "Beginner",
    steps: [
      "Sit comfortably and relax your neck and shoulders.",
      "Place all 10 fingertips (not nails) at your temples.",
      "Apply firm circular pressure inward — 5 clockwise, 5 counter-clockwise.",
      "Slowly walk fingers toward the crown, repeating the circular motion every 1–2 cm.",
      "At the crown, press firmly for 10 seconds, then release.",
      "Move along the hairline — forehead, ears, nape — 30 seconds each.",
      "Finish with light finger-drumming over the entire scalp for 30 seconds.",
    ],
    tips: [
      "Do this daily, ideally before bed or pre-wash.",
      "For extra benefit, apply a few drops of rosemary oil first.",
      "Consistent 4-minute sessions show results in 24 weeks.",
    ],
    gradientColors: ["#1A5235", "#2E7D52"],
  },
  {
    id: "v2",
    title: "Deep Moisture Oil Application Method",
    description: "Lock in hydration for 72+ hours with this layered oil-sealing technique — perfect for dry or high-porosity hair.",
    duration: "7:12",
    instructor: "Alyssa Simons",
    instructorTitle: "Licensed Cosmetologist",
    category: "moisture",
    techniqueLabel: "Oil Sealing",
    youtubeId: "u8f6LjfK_bk",
    views: "213K",
    targetMetrics: ["moisture"],
    forHairTypes: ["wavy", "curly", "coily"],
    trending: false,
    difficulty: "Beginner",
    steps: [
      "Start with freshly washed, damp hair (not soaking wet).",
      "Section hair into 4 parts: two front, two back.",
      "Apply your leave-in conditioner evenly to one section.",
      "While still damp, apply 2–3 drops of a lightweight oil (argan or jojoba).",
      "Smooth from mid-shaft to ends — never the scalp.",
      "Twist or braid that section loosely to keep moisture trapped.",
      "Repeat for each section, then style as normal.",
    ],
    tips: [
      "Always apply oil AFTER your water-based product, not before.",
      "Heavier oils (castor, coconut) are better for sealing, not absorbing.",
      "Avoid mineral oil — it creates buildup without true moisture.",
    ],
    gradientColors: ["#4A90A4", "#2E6B80"],
  },
  {
    id: "v3",
    title: "Proper Hair Washing Technique",
    description: "Most people wash their hair incorrectly. This guide shows the exact method to clean your scalp without stripping natural oils.",
    duration: "6:05",
    instructor: "James Chen",
    instructorTitle: "Scalp Specialist",
    category: "scalp",
    techniqueLabel: "Washing Method",
    youtubeId: "9mONJlhpS8M",
    views: "1.1M",
    targetMetrics: ["scalpHealth", "damage"],
    forHairTypes: ["straight", "wavy", "curly", "coily"],
    trending: true,
    difficulty: "Beginner",
    steps: [
      "Detangle hair completely BEFORE wetting — this prevents breakage.",
      "Rinse with lukewarm (not hot) water for at least 60 seconds.",
      "Dilute your shampoo slightly with water in your palm before applying.",
      "Apply only to the scalp — use fingertip pads, not nails.",
      "Massage the scalp in a zigzag motion from front to back for 2–3 minutes.",
      "Let the rinse-off suds cleanse the lengths — don't scrub the ends.",
      "Rinse thoroughly, then follow with conditioner on mid-lengths and ends only.",
    ],
    tips: [
      "Finish with a 30-second cool rinse — it seals the cuticle.",
      "Wash frequency depends on your scalp type, not hair type.",
      "A squeaky-clean feel means your natural oils are stripped — that's bad.",
    ],
    gradientColors: ["#6B4E9A", "#4A3570"],
  },
  {
    id: "v4",
    title: "Protein Treatment for Damaged Hair",
    description: "Rebuild broken disulfide bonds and restore elasticity with this structured protein treatment routine.",
    duration: "9:48",
    instructor: "Dr. Michele Green",
    instructorTitle: "Dermatologist",
    category: "strength",
    techniqueLabel: "Protein Treatment",
    youtubeId: "Yq2JDmXN7Bc",
    views: "378K",
    targetMetrics: ["hairStrength", "damage"],
    forHairTypes: ["wavy", "curly", "coily"],
    trending: false,
    difficulty: "Intermediate",
    steps: [
      "Shampoo hair with a clarifying shampoo to remove buildup first.",
      "Gently squeeze out excess water with a microfiber towel.",
      "Apply the protein treatment from roots to ends in sections.",
      "Comb through each section with a wide-tooth comb to distribute evenly.",
      "Cover with a shower cap and apply gentle heat for 20 minutes.",
      "Rinse thoroughly with cool water.",
      "Follow immediately with a moisturizing deep conditioner — do not skip this.",
    ],
    tips: [
      "Never use a protein treatment more than once every 2–4 weeks.",
      "Signs you need protein: stretchy, mushy hair that won't hold a style.",
      "Always follow protein with moisture — they must be balanced.",
    ],
    gradientColors: ["#C9A84C", "#8B6914"],
  },
  {
    id: "v5",
    title: "Rice Water Rinse for Growth & Shine",
    description: "This ancient Asian beauty secret strengthens hair with inositol, a carbohydrate that repairs damage from the inside out.",
    duration: "4:30",
    instructor: "Priya Sharma",
    instructorTitle: "Natural Hair Coach",
    category: "growth",
    techniqueLabel: "Rice Water Rinse",
    youtubeId: "f1Ao9rHq2Co",
    views: "2.3M",
    targetMetrics: ["hairStrength", "scalpHealth"],
    forHairTypes: ["straight", "wavy", "curly", "coily"],
    trending: true,
    difficulty: "Beginner",
    steps: [
      "Measure 1 cup of uncooked rice — white or brown both work.",
      "Rinse briefly to remove dirt, then soak in 2 cups of water for 30 minutes.",
      "Swirl and knead the rice to release starch — the water should turn milky.",
      "Strain out the rice and keep the water.",
      "Optional: let it ferment 24 hours for stronger results (refrigerate after).",
      "After shampooing, pour the rice water through your hair.",
      "Massage into scalp for 2 minutes, then leave on for 10–20 minutes.",
      "Rinse out thoroughly with cool water.",
    ],
    tips: [
      "Use it as a weekly treatment, not daily — protein overload is real.",
      "Fermented rice water is more potent but has a sour smell.",
      "Mix in a few drops of lavender or rosemary oil to improve the scent.",
    ],
    gradientColors: ["#D4A5A5", "#9B5E5E"],
  },
  {
    id: "v6",
    title: "Hot Oil Treatment for Deep Repair",
    description: "Penetrating warm oils open the hair cuticle and deposit nourishment deep into the cortex — reversing months of damage.",
    duration: "8:15",
    instructor: "Renee Rouleau",
    instructorTitle: "Hair & Scalp Expert",
    category: "moisture",
    techniqueLabel: "Hot Oil Treatment",
    youtubeId: "bJxXoKPqFMo",
    views: "567K",
    targetMetrics: ["moisture", "damage", "hairStrength"],
    forHairTypes: ["straight", "wavy", "curly", "coily"],
    trending: false,
    difficulty: "Intermediate",
    steps: [
      "Choose your oil: olive (coarse hair), coconut (fine hair), or argan (all types).",
      "Warm 2–3 tablespoons of oil in a heat-safe bowl over hot water — never microwave.",
      "Test temperature on your wrist — it should feel warm but comfortable.",
      "Apply to dry or slightly damp hair, starting at the ends.",
      "Massage gently into scalp with fingertips — 2 minutes.",
      "Cover hair with a shower cap, then wrap with a warm towel.",
      "Leave on for 30–45 minutes, then shampoo out fully.",
    ],
    tips: [
      "Do this treatment once a week for damaged hair, twice a month for maintenance.",
      "The warmth helps the cuticle open — that's why timing matters.",
      "Coconut oil can be left in overnight for extra deep conditioning.",
    ],
    gradientColors: ["#8E4B1E", "#5C2D0A"],
  },
  {
    id: "v7",
    title: "Inversion Method for 1 Inch of Growth",
    description: "Flip your head upside down while massaging to send an extra rush of blood to follicles — reportedly gaining an inch in a month.",
    duration: "3:50",
    instructor: "Cassandra Green",
    instructorTitle: "Natural Hair Influencer",
    category: "growth",
    techniqueLabel: "Inversion Method",
    youtubeId: "XkTGCNepWOU",
    views: "4.7M",
    targetMetrics: ["scalpHealth"],
    forHairTypes: ["straight", "wavy", "curly", "coily"],
    trending: true,
    difficulty: "Beginner",
    steps: [
      "Warm 1 tablespoon of castor or coconut oil in your hands.",
      "Sit on a chair and lean forward so your head hangs upside down.",
      "Apply the oil to your scalp and massage in circular motions for 4 minutes.",
      "Stay inverted the entire time — this is key.",
      "Slowly sit back up to avoid dizziness.",
      "Leave the oil in for at least 1 hour (or overnight).",
      "Do this once a day for 7 consecutive days, then take a 3-week break.",
    ],
    tips: [
      "Avoid this if you have high blood pressure or vertigo.",
      "The break is mandatory — daily use loses effectiveness.",
      "Track your growth with a tape measure at the start and end of the week.",
    ],
    gradientColors: ["#2E5D8E", "#1A3A5C"],
  },
  {
    id: "v8",
    title: "Curly Girl Method Wash Day",
    description: "A full CGM wash day from start to finish — cleanse, condition, style, and dry without a single heat tool.",
    duration: "12:40",
    instructor: "Gena Marie",
    instructorTitle: "Curly Hair Specialist",
    category: "technique",
    techniqueLabel: "CGM Wash Day",
    youtubeId: "GHFqQPEi7rE",
    views: "892K",
    targetMetrics: ["moisture", "scalpHealth"],
    forHairTypes: ["wavy", "curly", "coily"],
    trending: false,
    difficulty: "Intermediate",
    steps: [
      "Start with a co-wash or sulfate-free shampoo on the scalp only.",
      "Apply a rich conditioner from ears to ends — detangle with a wide-tooth comb.",
      "Rinse while scrunching — keep some conditioner in for slip.",
      "Plop hair in a microfiber towel or cotton T-shirt for 20 minutes.",
      "Apply a leave-in conditioner and gel in a 'prayer hands' smoothing motion.",
      "Scrunch upward to encourage curl clumping.",
      "Air-dry or use a diffuser on low heat — never rub or touch while drying.",
      "Once fully dry, scrunch out the crunch for soft, defined curls.",
    ],
    tips: [
      "The crunch is normal — it's the gel cast protecting your curls as they dry.",
      "Satin pillowcases protect your curls overnight.",
      "Low-porosity hair loves heat to open the cuticle for product absorption.",
    ],
    gradientColors: ["#1E7A4A", "#0D4A27"],
  },
  {
    id: "v9",
    title: "Overnight Hair Mask for Maximum Repair",
    description: "Sleep your way to healthier hair with this multi-step overnight treatment targeting dryness, breakage, and dullness simultaneously.",
    duration: "6:55",
    instructor: "Mimi Bong",
    instructorTitle: "Korean Beauty Expert",
    category: "moisture",
    techniqueLabel: "Overnight Mask",
    youtubeId: "W_0JvGexGXw",
    views: "341K",
    targetMetrics: ["moisture", "damage"],
    forHairTypes: ["straight", "wavy", "curly"],
    trending: false,
    difficulty: "Beginner",
    steps: [
      "Do this on dry or slightly damp hair before bed.",
      "Brush hair gently to remove all knots.",
      "Apply a generous amount of deep conditioner or hair mask from roots to ends.",
      "For thin hair: focus mainly on mid-shaft and ends.",
      "Braid hair loosely in one or two sections.",
      "Cover with a satin sleep cap or wrap in a silk scarf.",
      "In the morning, rinse with lukewarm water and style as normal.",
    ],
    tips: [
      "Lay a satin pillowcase as backup in case your cap slips off.",
      "Honey-based masks work especially well for overnight treatments.",
      "Do this once a week for a month to see a real transformation.",
    ],
    gradientColors: ["#7B4EA0", "#4A2C70"],
  },
  {
    id: "v10",
    title: "Protective Styling: Beginner Box Braids",
    description: "Learn to install neat box braids that protect your ends, retain length, and give your hair a break from daily manipulation.",
    duration: "14:22",
    instructor: "Nadia Tolbert",
    instructorTitle: "Natural Hair Stylist",
    category: "technique",
    techniqueLabel: "Protective Styling",
    youtubeId: "oGzRJ3fOb5s",
    views: "1.6M",
    targetMetrics: ["hairStrength", "damage"],
    forHairTypes: ["curly", "coily"],
    trending: false,
    difficulty: "Advanced",
    steps: [
      "Start with freshly washed, moisturized, and stretched hair.",
      "Divide hair into a grid pattern — clean square parts look most polished.",
      "Moisturize each section before braiding — use a butter or cream.",
      "Start braiding from the root, incorporating extension hair at the third stitch.",
      "Keep consistent tension — not too tight (it damages follicles).",
      "Braid to the end, secure with a small elastic or dip in hot water if using kanekalon.",
      "Seal the edges with light-hold edge control — don't slick too tightly.",
    ],
    tips: [
      "Never leave box braids in longer than 6–8 weeks.",
      "Moisturize your scalp weekly while in the style with diluted oil.",
      "If your scalp hurts after installation, the tension is too tight.",
    ],
    gradientColors: ["#3A5A8C", "#1E3560"],
  },
];

const FILTER_OPTIONS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "foryou", label: "For You" },
  { key: "scalp", label: "Scalp" },
  { key: "moisture", label: "Moisture" },
  { key: "strength", label: "Strength" },
  { key: "technique", label: "Technique" },
  { key: "saved", label: "Saved" },
];

const DIFFICULTY_COLORS: Record<string, string> = {
  Beginner: "#2E7D52",
  Intermediate: "#C9A84C",
  Advanced: "#D64045",
};

function VideoThumbnail({
  video,
  size = "card",
}: {
  video: VideoGuide;
  size?: "card" | "featured";
}) {
  const height = size === "featured" ? 200 : 140;

  return (
    <LinearGradient
      colors={video.gradientColors as [string, string]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.thumbnail, { height }]}
    >
      <View style={styles.thumbnailOverlay}>
        <View style={styles.playButton}>
          <Feather name="play" size={size === "featured" ? 28 : 20} color="#fff" />
        </View>
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{video.duration}</Text>
        </View>
      </View>
      <View style={styles.categoryBadge}>
        <Text style={styles.categoryBadgeText}>{video.techniqueLabel}</Text>
      </View>
    </LinearGradient>
  );
}

function VideoCard({
  video,
  onPress,
  onSave,
  isSaved,
  matchReason,
}: {
  video: VideoGuide;
  onPress: () => void;
  onSave: () => void;
  isSaved: boolean;
  matchReason?: string;
}) {
  const colors = useColors();

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <VideoThumbnail video={video} />
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]} numberOfLines={2}>
            {video.title}
          </Text>
          <TouchableOpacity onPress={onSave} style={styles.saveButton} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Feather
              name="heart"
              size={20}
              color={isSaved ? "#D64045" : colors.mutedForeground}
              style={{ opacity: isSaved ? 1 : 0.6 }}
            />
          </TouchableOpacity>
        </View>
        <Text style={[styles.instructor, { color: colors.mutedForeground }]}>
          {video.instructor} · {video.instructorTitle}
        </Text>
        <View style={styles.cardMeta}>
          <View style={[styles.difficultyBadge, { backgroundColor: DIFFICULTY_COLORS[video.difficulty] + "20" }]}>
            <Text style={[styles.difficultyText, { color: DIFFICULTY_COLORS[video.difficulty] }]}>
              {video.difficulty}
            </Text>
          </View>
          <Text style={[styles.views, { color: colors.mutedForeground }]}>
            {video.views} views
          </Text>
        </View>
        {matchReason && (
          <View style={[styles.matchBadge, { backgroundColor: colors.secondary }]}>
            <Feather name="zap" size={11} color={colors.primary} />
            <Text style={[styles.matchText, { color: colors.primary }]}>{matchReason}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

function VideoDetailModal({
  video,
  visible,
  onClose,
  isSaved,
  onSave,
}: {
  video: VideoGuide | null;
  visible: boolean;
  onClose: () => void;
  isSaved: boolean;
  onSave: () => void;
}) {
  const colors = useColors();

  if (!video) return null;

  const openYouTube = async () => {
    await WebBrowser.openBrowserAsync(`https://www.youtube.com/watch?v=${video.youtubeId}`);
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.modalCloseBtn}>
            <Feather name="x" size={22} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.modalHeaderTitle, { color: colors.foreground }]} numberOfLines={1}>
            {video.techniqueLabel}
          </Text>
          <TouchableOpacity onPress={onSave} style={styles.modalCloseBtn}>
            <Feather name="heart" size={22} color={isSaved ? "#D64045" : colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <VideoThumbnail video={video} size="featured" />

          <View style={styles.modalBody}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>{video.title}</Text>
            <View style={styles.modalMetaRow}>
              <Text style={[styles.modalMeta, { color: colors.mutedForeground }]}>
                {video.instructor} · {video.instructorTitle}
              </Text>
              <Text style={[styles.modalMeta, { color: colors.mutedForeground }]}>
                {video.duration} · {video.views} views
              </Text>
            </View>

            <TouchableOpacity
              onPress={openYouTube}
              activeOpacity={0.85}
              style={[styles.watchBtn, { backgroundColor: colors.primary }]}
            >
              <Feather name="youtube" size={18} color="#fff" />
              <Text style={styles.watchBtnText}>Watch on YouTube</Text>
            </TouchableOpacity>

            <Text style={[styles.descriptionText, { color: colors.mutedForeground }]}>
              {video.description}
            </Text>

            <View style={[styles.sectionDivider, { backgroundColor: colors.border }]} />

            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Step-by-Step Guide
            </Text>
            {video.steps.map((step, index) => (
              <View key={index} style={styles.stepRow}>
                <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                  <Text style={styles.stepNumberText}>{index + 1}</Text>
                </View>
                <Text style={[styles.stepText, { color: colors.foreground }]}>{step}</Text>
              </View>
            ))}

            <View style={[styles.sectionDivider, { backgroundColor: colors.border }]} />

            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Pro Tips</Text>
            {video.tips.map((tip, index) => (
              <View key={index} style={styles.tipRow}>
                <Feather name="check-circle" size={15} color={colors.primary} style={{ marginTop: 2 }} />
                <Text style={[styles.tipText, { color: colors.mutedForeground }]}>{tip}</Text>
              </View>
            ))}

            <View style={{ height: 40 }} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

export default function VideosScreen() {
  const colors = useColors();
  const { analyses, savedVideoIds, toggleSavedVideo } = useApp();
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [selectedVideo, setSelectedVideo] = useState<VideoGuide | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const latestAnalysis = analyses.length > 0 ? analyses[0] : null;

  const weakMetrics = useMemo(() => {
    if (!latestAnalysis?.metrics) return [];
    return Object.entries(latestAnalysis.metrics)
      .filter(([, score]) => score < 60)
      .map(([key]) => key);
  }, [latestAnalysis]);

  const getMatchReason = useCallback(
    (video: VideoGuide): string | undefined => {
      if (!latestAnalysis) return undefined;
      const matched = video.targetMetrics.find((m) => weakMetrics.includes(m));
      if (!matched) return undefined;
      const labels: Record<string, string> = {
        scalpHealth: "Targets your scalp health",
        moisture: "Addresses your dryness",
        hairStrength: "Strengthens your hair",
        damage: "Repairs your damage",
        consistency: "Builds your routine",
      };
      return labels[matched] ?? "Matches your hair profile";
    },
    [latestAnalysis, weakMetrics]
  );

  const recommendedVideos = useMemo(() => {
    if (!latestAnalysis) return [];
    return VIDEOS.filter((v) => v.targetMetrics.some((m) => weakMetrics.includes(m))).slice(0, 3);
  }, [latestAnalysis, weakMetrics]);

  const trendingVideos = useMemo(() => VIDEOS.filter((v) => v.trending), []);

  const filteredVideos = useMemo(() => {
    switch (activeFilter) {
      case "all":
        return VIDEOS;
      case "foryou":
        return VIDEOS.filter((v) => v.targetMetrics.some((m) => weakMetrics.includes(m)));
      case "scalp":
        return VIDEOS.filter((v) => v.category === "scalp");
      case "moisture":
        return VIDEOS.filter((v) => v.category === "moisture");
      case "strength":
        return VIDEOS.filter((v) => v.category === "strength" || v.category === "growth");
      case "technique":
        return VIDEOS.filter((v) => v.category === "technique");
      case "saved":
        return VIDEOS.filter((v) => savedVideoIds.includes(v.id));
      default:
        return VIDEOS;
    }
  }, [activeFilter, savedVideoIds, weakMetrics]);

  const openVideo = (video: VideoGuide) => {
    setSelectedVideo(video);
    setModalVisible(true);
  };

  const showSections = activeFilter === "all";

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Video Routines</Text>
        <Text style={[styles.headerSubtitle, { color: colors.mutedForeground }]}>
          Guided tutorials for your hair goals
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterBar}
        style={[styles.filterBarWrapper, { borderBottomColor: colors.border }]}
      >
        {FILTER_OPTIONS.map((f) => {
          const isActive = activeFilter === f.key;
          return (
            <TouchableOpacity
              key={f.key}
              onPress={() => setActiveFilter(f.key)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: isActive ? colors.primary : colors.muted,
                  borderColor: isActive ? colors.primary : colors.border,
                },
              ]}
            >
              {f.key === "saved" && (
                <Feather
                  name="heart"
                  size={12}
                  color={isActive ? "#fff" : colors.mutedForeground}
                  style={{ marginRight: 4 }}
                />
              )}
              <Text
                style={[
                  styles.filterChipText,
                  { color: isActive ? "#fff" : colors.mutedForeground },
                ]}
              >
                {f.label}
                {f.key === "saved" && savedVideoIds.length > 0 ? ` (${savedVideoIds.length})` : ""}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <FlatList
        data={filteredVideos}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          showSections ? (
            <View>
              {latestAnalysis && recommendedVideos.length > 0 && (
                <View style={styles.section}>
                  <View style={styles.sectionHeaderRow}>
                    <View style={[styles.sectionIconWrap, { backgroundColor: colors.secondary }]}>
                      <Feather name="zap" size={14} color={colors.primary} />
                    </View>
                    <Text style={[styles.sectionHeading, { color: colors.foreground }]}>
                      Recommended for You
                    </Text>
                  </View>
                  <Text style={[styles.sectionDesc, { color: colors.mutedForeground }]}>
                    Based on your latest hair analysis
                  </Text>
                  {recommendedVideos.map((video) => (
                    <VideoCard
                      key={video.id}
                      video={video}
                      onPress={() => openVideo(video)}
                      onSave={() => toggleSavedVideo(video.id)}
                      isSaved={savedVideoIds.includes(video.id)}
                      matchReason={getMatchReason(video)}
                    />
                  ))}
                </View>
              )}

              {!latestAnalysis && (
                <View style={[styles.emptyAnalysis, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Feather name="camera" size={28} color={colors.mutedForeground} />
                  <Text style={[styles.emptyAnalysisTitle, { color: colors.foreground }]}>
                    Get personalised picks
                  </Text>
                  <Text style={[styles.emptyAnalysisText, { color: colors.mutedForeground }]}>
                    Run a hair analysis to unlock video recommendations tailored to your hair's needs.
                  </Text>
                </View>
              )}

              <View style={styles.section}>
                <View style={styles.sectionHeaderRow}>
                  <View style={[styles.sectionIconWrap, { backgroundColor: "#FFF3E0" }]}>
                    <Feather name="trending-up" size={14} color="#E65100" />
                  </View>
                  <Text style={[styles.sectionHeading, { color: colors.foreground }]}>
                    Trending Now
                  </Text>
                </View>
                <Text style={[styles.sectionDesc, { color: colors.mutedForeground }]}>
                  Most-watched this week
                </Text>
                {trendingVideos.map((video) => (
                  <VideoCard
                    key={video.id}
                    video={video}
                    onPress={() => openVideo(video)}
                    onSave={() => toggleSavedVideo(video.id)}
                    isSaved={savedVideoIds.includes(video.id)}
                  />
                ))}
              </View>

              <View style={styles.sectionHeaderRow}>
                <View style={[styles.sectionIconWrap, { backgroundColor: colors.muted }]}>
                  <Feather name="grid" size={14} color={colors.mutedForeground} />
                </View>
                <Text style={[styles.sectionHeading, { color: colors.foreground }]}>
                  All Guides
                </Text>
              </View>
              <View style={{ height: 8 }} />
            </View>
          ) : activeFilter === "saved" && filteredVideos.length === 0 ? (
            <View style={[styles.emptyAnalysis, { backgroundColor: colors.card, borderColor: colors.border, marginTop: 32 }]}>
              <Feather name="heart" size={28} color={colors.mutedForeground} />
              <Text style={[styles.emptyAnalysisTitle, { color: colors.foreground }]}>
                No saved videos yet
              </Text>
              <Text style={[styles.emptyAnalysisText, { color: colors.mutedForeground }]}>
                Tap the heart icon on any video to save it here for quick access.
              </Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <VideoCard
            video={item}
            onPress={() => openVideo(item)}
            onSave={() => toggleSavedVideo(item.id)}
            isSaved={savedVideoIds.includes(item.id)}
            matchReason={activeFilter === "foryou" ? getMatchReason(item) : undefined}
          />
        )}
        ListFooterComponent={<View style={{ height: 100 }} />}
      />

      <VideoDetailModal
        video={selectedVideo}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        isSaved={selectedVideo ? savedVideoIds.includes(selectedVideo.id) : false}
        onSave={() => selectedVideo && toggleSavedVideo(selectedVideo.id)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  filterBarWrapper: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  filterBar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  sectionIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionHeading: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  sectionDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginBottom: 12,
    marginLeft: 36,
  },
  card: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    marginBottom: 14,
  },
  thumbnail: {
    width: "100%",
    justifyContent: "flex-end",
    alignItems: "flex-end",
    padding: 10,
  },
  thumbnailOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  playButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.6)",
  },
  durationBadge: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  durationText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  categoryBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 8,
  },
  categoryBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  cardContent: {
    padding: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
    lineHeight: 21,
  },
  saveButton: {
    padding: 2,
  },
  instructor: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 3,
    marginBottom: 8,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  difficultyText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  views: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  matchBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  matchText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  emptyAnalysis: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 24,
    alignItems: "center",
    marginBottom: 24,
    gap: 8,
  },
  emptyAnalysisTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  emptyAnalysisText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalCloseBtn: {
    padding: 4,
    width: 36,
    alignItems: "center",
  },
  modalHeaderTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
    textAlign: "center",
  },
  modalBody: {
    padding: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    lineHeight: 30,
    marginBottom: 6,
  },
  modalMetaRow: {
    gap: 2,
    marginBottom: 16,
  },
  modalMeta: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  watchBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 20,
  },
  watchBtnText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  descriptionText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  sectionDivider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    marginBottom: 16,
  },
  stepRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 14,
    alignItems: "flex-start",
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  stepNumberText: {
    color: "#fff",
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  tipRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
    alignItems: "flex-start",
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
});
