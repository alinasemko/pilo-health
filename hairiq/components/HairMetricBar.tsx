import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface HairMetricBarProps {
  label: string;
  value: number;
  color?: string;
}

export function HairMetricBar({ label, value, color }: HairMetricBarProps) {
  const colors = useColors();
  const animWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(animWidth, {
      toValue: value,
      useNativeDriver: false,
      delay: 200,
    }).start();
  }, [value]);

  const barColor = color || (value >= 70 ? colors.success : value >= 45 ? colors.warning : colors.destructive);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
        <Text style={[styles.value, { color: barColor }]}>{value}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.scoreTrack }]}>
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor: barColor,
              width: animWidth.interpolate({
                inputRange: [0, 100],
                outputRange: ["0%", "100%"],
              }),
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  label: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  value: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
  },
});
