import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { useCallback, useMemo, useState } from "react";
import {
  Dimensions,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { Analysis } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const { width: SCREEN_W } = Dimensions.get("window");
const THUMB_SIZE = Math.floor((SCREEN_W - 40 - 10) / 2);
const BATCH_SIZE = 10;

function cloudinaryThumb(secureUrl: string, size = THUMB_SIZE * 2): string {
  if (!secureUrl.includes("cloudinary.com")) return secureUrl;
  return secureUrl.replace(
    "/upload/",
    `/upload/c_fill,w_${size},h_${size},q_auto,f_auto/`
  );
}

function cloudinaryFull(secureUrl: string): string {
  if (!secureUrl.includes("cloudinary.com")) return secureUrl;
  return secureUrl.replace("/upload/", "/upload/c_limit,w_1800,q_auto,f_auto/");
}

function scoreColor(score: number): string {
  if (score >= 75) return "#2E7D52";
  if (score >= 50) return "#C9A84C";
  return "#D64045";
}

interface TimelineEntry {
  analysisId: string;
  date: string;
  score: number;
  imageUri: string;
  isCloudinary: boolean;
}

function buildEntries(analyses: Analysis[]): TimelineEntry[] {
  const entries: TimelineEntry[] = [];
  for (const a of analyses) {
    const photo = a.photos?.[0];
    if (!photo) continue;
    const uri = photo.cloudinaryUrl ?? photo.uri;
    if (!uri) continue;
    entries.push({
      analysisId: a.id,
      date: a.date,
      score: a.score,
      imageUri: uri,
      isCloudinary: !!photo.cloudinaryUrl,
    });
  }
  return entries;
}

interface FullViewModalProps {
  entry: TimelineEntry | null;
  onClose: () => void;
}

function FullViewModal({ entry, onClose }: FullViewModalProps) {
  const colors = useColors();
  if (!entry) return null;
  const uri = entry.isCloudinary ? cloudinaryFull(entry.imageUri) : entry.imageUri;
  const dateStr = new Date(entry.date).toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  });

  return (
    <Modal visible animationType="fade" transparent statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={[styles.fullCard, { backgroundColor: colors.background }]}>
          <View style={styles.fullHeader}>
            <View>
              <Text style={[styles.fullDate, { color: colors.foreground }]}>{dateStr}</Text>
              <Text style={[styles.fullScore, { color: scoreColor(entry.score) }]}>
                Score: {entry.score}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.muted }]}>
              <Feather name="x" size={18} color={colors.foreground} />
            </TouchableOpacity>
          </View>
          <Image
            source={{ uri }}
            style={styles.fullImage}
            contentFit="contain"
            transition={200}
          />
        </View>
      </View>
    </Modal>
  );
}

interface CompareModalProps {
  entryA: TimelineEntry | null;
  entryB: TimelineEntry | null;
  onClose: () => void;
}

function CompareModal({ entryA, entryB, onClose }: CompareModalProps) {
  const colors = useColors();
  if (!entryA || !entryB) return null;

  const sortedA = new Date(entryA.date) <= new Date(entryB.date) ? entryA : entryB;
  const sortedB = new Date(entryA.date) <= new Date(entryB.date) ? entryB : entryA;

  const uriA = sortedA.isCloudinary ? cloudinaryFull(sortedA.imageUri) : sortedA.imageUri;
  const uriB = sortedB.isCloudinary ? cloudinaryFull(sortedB.imageUri) : sortedB.imageUri;

  const delta = sortedB.score - sortedA.score;
  const deltaLabel = delta > 0 ? `+${delta}` : `${delta}`;

  const shortDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <Modal visible animationType="slide" transparent statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={[styles.compareCard, { backgroundColor: colors.background }]}>
          <View style={styles.compareHeader}>
            <Text style={[styles.compareTitle, { color: colors.foreground }]}>Before vs After</Text>
            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.muted }]}>
              <Feather name="x" size={18} color={colors.foreground} />
            </TouchableOpacity>
          </View>

          <View style={styles.compareImages}>
            <View style={styles.compareCol}>
              <Image source={{ uri: uriA }} style={styles.compareImage} contentFit="cover" transition={200} />
              <Text style={[styles.compareDate, { color: colors.mutedForeground }]}>{shortDate(sortedA.date)}</Text>
              <Text style={[styles.compareScore, { color: scoreColor(sortedA.score) }]}>{sortedA.score}</Text>
            </View>

            <View style={styles.compareDivider}>
              <View style={[styles.compareDividerLine, { backgroundColor: colors.border }]} />
              <View style={[styles.compareDeltaBadge, { backgroundColor: delta >= 0 ? "#D1FAE5" : "#FEE2E2" }]}>
                <Text style={[styles.compareDeltaText, { color: delta >= 0 ? "#065F46" : "#991B1B" }]}>
                  {deltaLabel}
                </Text>
              </View>
              <View style={[styles.compareDividerLine, { backgroundColor: colors.border }]} />
            </View>

            <View style={styles.compareCol}>
              <Image source={{ uri: uriB }} style={styles.compareImage} contentFit="cover" transition={200} />
              <Text style={[styles.compareDate, { color: colors.mutedForeground }]}>{shortDate(sortedB.date)}</Text>
              <Text style={[styles.compareScore, { color: scoreColor(sortedB.score) }]}>{sortedB.score}</Text>
            </View>
          </View>

          <View style={[styles.compareInsight, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name={delta >= 0 ? "trending-up" : "trending-down"} size={16} color={delta >= 0 ? "#2E7D52" : "#D64045"} />
            <Text style={[styles.compareInsightText, { color: colors.mutedForeground }]}>
              {delta > 0
                ? `Hair health improved by ${delta} points between these two scans.`
                : delta < 0
                ? `Hair health decreased by ${Math.abs(delta)} points. Consider adjusting your routine.`
                : "No change in hair health score between these scans."}
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

interface Props {
  analyses: Analysis[];
}

export function PhotoTimeline({ analyses }: Props) {
  const colors = useColors();
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [selected, setSelected] = useState<string[]>([]);
  const [fullViewEntry, setFullViewEntry] = useState<TimelineEntry | null>(null);
  const [compareVisible, setCompareVisible] = useState(false);

  const entries = useMemo(() => buildEntries(analyses), [analyses]);
  const visible = useMemo(() => entries.slice(0, visibleCount), [entries, visibleCount]);
  const hasMore = visibleCount < entries.length;

  const handleTap = useCallback((entry: TimelineEntry) => {
    if (selected.includes(entry.analysisId)) {
      setSelected((s) => s.filter((id) => id !== entry.analysisId));
    } else if (selected.length === 2) {
      setSelected([selected[1], entry.analysisId]);
    } else if (selected.length === 1) {
      setSelected([selected[0], entry.analysisId]);
    } else {
      setSelected([entry.analysisId]);
    }
  }, [selected]);

  const handleDoubleTap = useCallback((entry: TimelineEntry) => {
    setFullViewEntry(entry);
  }, []);

  const entryA = entries.find((e) => e.analysisId === selected[0]) ?? null;
  const entryB = entries.find((e) => e.analysisId === selected[1]) ?? null;

  if (entries.length === 0) {
    return (
      <View style={[styles.emptyBox, { borderColor: colors.border, backgroundColor: colors.card }]}>
        <Feather name="image" size={28} color={colors.mutedForeground} />
        <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No photos yet</Text>
        <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
          Scan your hair to start building your photo timeline
        </Text>
      </View>
    );
  }

  const rows: TimelineEntry[][] = [];
  for (let i = 0; i < visible.length; i += 2) {
    rows.push(visible.slice(i, i + 2));
  }

  return (
    <View>
      <FullViewModal entry={fullViewEntry} onClose={() => setFullViewEntry(null)} />
      <CompareModal
        entryA={compareVisible ? entryA : null}
        entryB={compareVisible ? entryB : null}
        onClose={() => setCompareVisible(false)}
      />

      {selected.length > 0 && (
        <View style={[styles.selectionBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.selectionText, { color: colors.mutedForeground }]}>
            {selected.length === 2 ? "2 selected — ready to compare" : "1 selected — tap another to compare, or tap again to view"}
          </Text>
          <View style={styles.selectionActions}>
            {selected.length === 2 && (
              <TouchableOpacity
                style={[styles.compareBtn, { backgroundColor: colors.primary }]}
                onPress={() => setCompareVisible(true)}
              >
                <Feather name="layers" size={13} color="#fff" />
                <Text style={styles.compareBtnText}>Compare</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => setSelected([])}>
              <Feather name="x" size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.grid}>
        {rows.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map((entry) => {
              const isSelected = selected.includes(entry.analysisId);
              const selectionIndex = selected.indexOf(entry.analysisId);
              const thumbUri = entry.isCloudinary
                ? cloudinaryThumb(entry.imageUri)
                : entry.imageUri;
              const dateStr = new Date(entry.date).toLocaleDateString("en-US", {
                month: "short", day: "numeric",
              });

              return (
                <Pressable
                  key={entry.analysisId}
                  onPress={() => {
                    if (isSelected && selected.length === 1) {
                      setFullViewEntry(entry);
                    } else {
                      handleTap(entry);
                    }
                  }}
                  style={[
                    styles.thumbWrap,
                    isSelected && { borderColor: colors.primary, borderWidth: 2 },
                    !isSelected && { borderColor: "transparent", borderWidth: 2 },
                  ]}
                >
                  <Image
                    source={{ uri: thumbUri }}
                    style={styles.thumb}
                    contentFit="cover"
                    transition={300}
                    recyclingKey={entry.analysisId}
                    cachePolicy="memory-disk"
                  />

                  <View style={[styles.scoreBadge, { backgroundColor: scoreColor(entry.score) }]}>
                    <Text style={styles.scoreBadgeText}>{entry.score}</Text>
                  </View>

                  <View style={[styles.dateBadge, { backgroundColor: "rgba(0,0,0,0.55)" }]}>
                    <Text style={styles.dateBadgeText}>{dateStr}</Text>
                  </View>

                  {isSelected && (
                    <View style={[styles.selectedOverlay, { backgroundColor: colors.primary + "33" }]}>
                      <View style={[styles.selectedBubble, { backgroundColor: colors.primary }]}>
                        <Text style={styles.selectedNum}>{selectionIndex + 1}</Text>
                      </View>
                    </View>
                  )}
                </Pressable>
              );
            })}
            {row.length === 1 && <View style={styles.thumbPlaceholder} />}
          </View>
        ))}
      </View>

      {hasMore && (
        <TouchableOpacity
          style={[styles.loadMore, { borderColor: colors.border, backgroundColor: colors.card }]}
          onPress={() => setVisibleCount((c) => c + BATCH_SIZE)}
        >
          <Feather name="chevron-down" size={15} color={colors.primary} />
          <Text style={[styles.loadMoreText, { color: colors.primary }]}>
            Load {Math.min(BATCH_SIZE, entries.length - visibleCount)} more
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  emptyBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  emptyTitle: { fontFamily: "Inter_600SemiBold", fontSize: 15, textAlign: "center" },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 13, textAlign: "center", lineHeight: 19 },

  selectionBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
    gap: 10,
  },
  selectionText: { fontFamily: "Inter_400Regular", fontSize: 12, flex: 1, lineHeight: 17 },
  selectionActions: { flexDirection: "row", alignItems: "center", gap: 10 },
  compareBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  compareBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 12, color: "#fff" },

  grid: { gap: 10 },
  row: { flexDirection: "row", gap: 10 },
  thumbWrap: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: 12,
    overflow: "hidden",
    position: "relative",
  },
  thumb: { width: "100%", height: "100%" },
  thumbPlaceholder: { width: THUMB_SIZE, height: THUMB_SIZE },

  scoreBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  scoreBadgeText: { fontFamily: "Inter_700Bold", fontSize: 12, color: "#fff" },

  dateBadge: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  dateBadgeText: { fontFamily: "Inter_500Medium", fontSize: 11, color: "#fff" },

  selectedOverlay: {
    position: "absolute",
    inset: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedNum: { fontFamily: "Inter_700Bold", fontSize: 15, color: "#fff" },

  loadMore: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 10,
  },
  loadMoreText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  fullCard: {
    width: "100%",
    maxWidth: 440,
    borderRadius: 20,
    overflow: "hidden",
  },
  fullHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 18,
  },
  fullDate: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  fullScore: { fontFamily: "Inter_700Bold", fontSize: 22, marginTop: 2 },
  fullImage: { width: "100%", aspectRatio: 1 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },

  compareCard: {
    width: "100%",
    maxWidth: 440,
    borderRadius: 20,
    overflow: "hidden",
    padding: 18,
    gap: 16,
  },
  compareHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  compareTitle: { fontFamily: "Inter_700Bold", fontSize: 18 },
  compareImages: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  compareCol: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  compareImage: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 12,
  },
  compareDate: { fontFamily: "Inter_400Regular", fontSize: 11 },
  compareScore: { fontFamily: "Inter_700Bold", fontSize: 20 },
  compareDivider: {
    alignItems: "center",
    gap: 6,
    paddingBottom: 36,
  },
  compareDividerLine: { width: 1, height: 40 },
  compareDeltaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  compareDeltaText: { fontFamily: "Inter_700Bold", fontSize: 13 },
  compareInsight: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  compareInsightText: { fontFamily: "Inter_400Regular", fontSize: 13, flex: 1, lineHeight: 19 },
});
