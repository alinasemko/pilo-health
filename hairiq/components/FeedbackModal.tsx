import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Modal,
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
import type { FeedbackEntry, FeedbackFeeling } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const FEELINGS: { key: FeedbackFeeling; label: string; icon: string; positive: boolean }[] = [
  { key: "softer", label: "Softer", icon: "feather", positive: true },
  { key: "shinier", label: "Shinier", icon: "sun", positive: true },
  { key: "less_oily", label: "Less Oily", icon: "droplet", positive: true },
  { key: "less_frizzy", label: "Less Frizzy", icon: "wind", positive: true },
  { key: "stronger", label: "Stronger", icon: "shield", positive: true },
  { key: "more_volume", label: "More Volume", icon: "layers", positive: true },
  { key: "scalp_relief", label: "Scalp Relief", icon: "smile", positive: true },
  { key: "no_change", label: "No Change", icon: "minus", positive: false },
  { key: "worse", label: "Worse", icon: "frown", positive: false },
];

interface FeedbackModalProps {
  visible: boolean;
  routineId: string;
  onSubmit: (entry: FeedbackEntry) => void;
  onDismiss: () => void;
}

export function FeedbackModal({ visible, routineId, onSubmit, onDismiss }: FeedbackModalProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<FeedbackFeeling[]>([]);
  const [note, setNote] = useState("");

  const toggle = (key: FeedbackFeeling) => {
    if (Platform.OS !== "web") Haptics.selectionAsync();
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSubmit = () => {
    if (selected.length === 0) return;
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const entry: FeedbackEntry = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
      date: new Date().toISOString(),
      routineId,
      feelings: selected,
      note: note.trim() || undefined,
    };
    onSubmit(entry);
    setSelected([]);
    setNote("");
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onDismiss}>
      <View style={[styles.container, { backgroundColor: colors.background, paddingBottom: insets.bottom + 16 }]}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />

        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>How does your hair feel?</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              After completing this week's routine
            </Text>
          </View>
          <TouchableOpacity onPress={onDismiss} style={[styles.closeBtn, { backgroundColor: colors.muted }]}>
            <Feather name="x" size={18} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <View style={styles.grid}>
            {FEELINGS.map((f) => {
              const isSelected = selected.includes(f.key);
              return (
                <TouchableOpacity
                  key={f.key}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isSelected
                        ? f.positive ? colors.secondary : "#FEE2E2"
                        : colors.card,
                      borderColor: isSelected
                        ? f.positive ? colors.primary : colors.destructive
                        : colors.border,
                    },
                  ]}
                  onPress={() => toggle(f.key)}
                >
                  <Feather
                    name={f.icon as keyof typeof Feather.glyphMap}
                    size={18}
                    color={
                      isSelected
                        ? f.positive ? colors.primary : colors.destructive
                        : colors.mutedForeground
                    }
                  />
                  <Text
                    style={[
                      styles.chipLabel,
                      {
                        color: isSelected
                          ? f.positive ? colors.primary : colors.destructive
                          : colors.foreground,
                      },
                    ]}
                  >
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.noteLabel, { color: colors.foreground }]}>Add a note (optional)</Text>
          <TextInput
            style={[
              styles.noteInput,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.foreground,
              },
            ]}
            placeholder="e.g. scalp felt cleaner after the treatment..."
            placeholderTextColor={colors.mutedForeground}
            value={note}
            onChangeText={setNote}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.submitBtn,
              { backgroundColor: selected.length > 0 ? colors.primary : colors.muted },
            ]}
            onPress={handleSubmit}
            disabled={selected.length === 0}
          >
            <Feather
              name="check"
              size={18}
              color={selected.length > 0 ? colors.primaryForeground : colors.mutedForeground}
            />
            <Text
              style={[
                styles.submitText,
                { color: selected.length > 0 ? colors.primaryForeground : colors.mutedForeground },
              ]}
            >
              Log Feedback
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onDismiss} style={styles.skipBtn}>
            <Text style={[styles.skipText, { color: colors.mutedForeground }]}>Skip for now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 12,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 30,
    borderWidth: 1.5,
    gap: 6,
  },
  chipLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  noteLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    marginBottom: 8,
  },
  noteInput: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    minHeight: 80,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 10,
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 14,
    gap: 8,
  },
  submitText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
  skipBtn: {
    alignItems: "center",
    padding: 10,
  },
  skipText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
  },
});
