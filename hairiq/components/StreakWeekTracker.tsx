import { Feather } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

const NODE_SIZE = 30;
const STRAND_HEIGHT = 3;

function HairStrand({ filled, width }: { filled: boolean; width: number }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (filled) {
      Animated.timing(progress, {
        toValue: 1,
        duration: 500,
        delay: 100,
        useNativeDriver: false,
      }).start();
    } else {
      progress.setValue(0);
    }
  }, [filled]);

  const fillWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width],
  });

  return (
    <View style={[styles.strandTrack, { width, height: STRAND_HEIGHT }]}>
      <View style={[styles.strandBase, { width }]} />
      <Animated.View style={[styles.strandFill, { width: fillWidth }]} />
    </View>
  );
}

interface NodeProps {
  filled: boolean;
  isToday: boolean;
  dayLabel: string;
  index: number;
}

function HairNode({ filled, isToday, dayLabel, index }: NodeProps) {
  const colors = useColors();
  const scale = useRef(new Animated.Value(0.6)).current;
  const innerOpacity = useRef(new Animated.Value(0)).current;
  const pulseRing = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (filled) {
      Animated.sequence([
        Animated.delay(index * 80),
        Animated.parallel([
          Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 80, friction: 8 }),
          Animated.timing(innerOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        ]),
      ]).start();
    } else {
      scale.setValue(1);
      innerOpacity.setValue(0);
    }
  }, [filled]);

  useEffect(() => {
    if (isToday && !filled) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseRing, { toValue: 1.4, duration: 900, useNativeDriver: true }),
          Animated.timing(pulseRing, { toValue: 1, duration: 900, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [isToday, filled]);

  return (
    <View style={styles.nodeWrapper}>
      {/* Hair strand extending upward from each node */}
      <View style={[styles.hairStrandUp, { backgroundColor: filled ? "#2D2826" : "#E5E7EB" }]} />

      <View style={styles.nodeOuter}>
        {isToday && !filled && (
          <Animated.View
            style={[
              styles.pulseRing,
              { borderColor: colors.primary, transform: [{ scale: pulseRing }] },
            ]}
          />
        )}
        <Animated.View
          style={[
            styles.nodeBulb,
            {
              transform: [{ scale }],
              backgroundColor: filled
                ? "#1C1917"
                : isToday
                ? "transparent"
                : "transparent",
              borderColor: filled
                ? "#1C1917"
                : isToday
                ? colors.primary
                : "#D1D5DB",
              borderWidth: filled ? 0 : 2,
            },
          ]}
        >
          {filled && (
            <Animated.View style={[styles.innerDot, { opacity: innerOpacity }]} />
          )}
        </Animated.View>
      </View>

      {/* Hair tip extending downward */}
      <View style={[styles.hairTip, { backgroundColor: filled ? "#2D2826" : "#E5E7EB" }]} />

      <Text
        style={[
          styles.dayLabel,
          { color: filled ? "#1C1917" : isToday ? colors.primary : "#C4C4C4" },
        ]}
      >
        {dayLabel}
      </Text>
    </View>
  );
}

interface Props {
  checkInStreak: number;
  lastCheckIn: string;
}

export function StreakWeekTracker({ checkInStreak, lastCheckIn }: Props) {
  const colors = useColors();

  const today = new Date();
  const todayStr = today.toDateString();

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    return d;
  });

  const lastDate = lastCheckIn ? new Date(lastCheckIn) : null;

  const isCheckedIn = (day: Date): boolean => {
    if (!lastDate || checkInStreak === 0) return false;
    const dayMs = day.getTime();
    const lastMs = lastDate.getTime();
    const diffDays = Math.round((lastMs - dayMs) / 86400000);
    return diffDays >= 0 && diffDays < checkInStreak;
  };

  const isTodayNode = (day: Date) => day.toDateString() === todayStr;

  const DAY_ABBR = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const completedInWindow = days.filter((d) => isCheckedIn(d)).length;
  const allDone = completedInWindow === 7;

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>Weekly Check-In</Text>
          {checkInStreak > 0 && (
            <View style={[styles.streakPill, { backgroundColor: allDone ? "#1C1917" : colors.secondary }]}>
              <Feather name="zap" size={10} color={allDone ? "#fff" : colors.primary} />
              <Text style={[styles.streakPillText, { color: allDone ? "#fff" : colors.primary }]}>
                {checkInStreak}-day streak
              </Text>
            </View>
          )}
        </View>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {completedInWindow === 0
            ? "Upload a photo each day to build your streak"
            : completedInWindow === 7
            ? "Perfect week! Reward unlocked 🎁"
            : `${completedInWindow} of 7 days complete`}
        </Text>
      </View>

      <View style={styles.track}>
        {days.map((day, i) => {
          const filled = isCheckedIn(day);
          const isToday = isTodayNode(day);
          const label = DAY_ABBR[day.getDay()];
          return (
            <React.Fragment key={i}>
              <HairNode
                filled={filled}
                isToday={isToday}
                dayLabel={label}
                index={i}
              />
              {i < 6 && (
                <View style={styles.strandWrap}>
                  <HairStrand filled={filled && isCheckedIn(days[i + 1])} width={24} />
                </View>
              )}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    marginBottom: 14,
    gap: 16,
  },
  header: { gap: 5 },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  streakPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
  },
  streakPillText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    lineHeight: 17,
  },
  track: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  nodeWrapper: {
    alignItems: "center",
    gap: 0,
  },
  hairStrandUp: {
    width: 2,
    height: 8,
    borderRadius: 1,
    marginBottom: 2,
  },
  nodeOuter: {
    width: NODE_SIZE,
    height: NODE_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  pulseRing: {
    position: "absolute",
    width: NODE_SIZE,
    height: NODE_SIZE,
    borderRadius: NODE_SIZE / 2,
    borderWidth: 1.5,
  },
  nodeBulb: {
    width: NODE_SIZE,
    height: NODE_SIZE,
    borderRadius: NODE_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  innerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#fff",
  },
  hairTip: {
    width: 2,
    height: 5,
    borderRadius: 1,
    marginTop: 2,
  },
  dayLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    marginTop: 5,
    textAlign: "center",
  },
  strandWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 23,
  },
  strandTrack: {
    borderRadius: 2,
    overflow: "hidden",
  },
  strandBase: {
    position: "absolute",
    height: STRAND_HEIGHT,
    borderRadius: 2,
    backgroundColor: "#E5E7EB",
  },
  strandFill: {
    height: STRAND_HEIGHT,
    borderRadius: 2,
    backgroundColor: "#1C1917",
  },
});
