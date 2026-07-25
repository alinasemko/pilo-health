import React from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line, Path, Text as SvgText } from "react-native-svg";
import { useColors } from "@/hooks/useColors";
import type { ScoreEntry } from "@/context/AppContext";

interface ScoreHistoryChartProps {
  data: ScoreEntry[];
}

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CHART_WIDTH = SCREEN_WIDTH - 64;
const CHART_HEIGHT = 140;
const PADDING = 16;

export function ScoreHistoryChart({ data }: ScoreHistoryChartProps) {
  const colors = useColors();

  if (data.length < 2) {
    return (
      <View
        style={[
          styles.empty,
          { backgroundColor: colors.muted, borderRadius: 12 },
        ]}
      >
        <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
          Scan hair at least twice to see your trend
        </Text>
      </View>
    );
  }

  const scores = data.map((d) => d.score);
  const minScore = Math.max(0, Math.min(...scores) - 10);
  const maxScore = Math.min(100, Math.max(...scores) + 10);

  const xStep = (CHART_WIDTH - PADDING * 2) / (data.length - 1);

  const getX = (i: number) => PADDING + i * xStep;
  const getY = (score: number) =>
    PADDING + ((maxScore - score) / (maxScore - minScore)) * (CHART_HEIGHT - PADDING * 2);

  const pathD = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(d.score)}`)
    .join(" ");

  const areaD =
    pathD +
    ` L ${getX(data.length - 1)} ${CHART_HEIGHT - PADDING}` +
    ` L ${getX(0)} ${CHART_HEIGHT - PADDING} Z`;

  const latestScore = data[data.length - 1].score;
  const scoreColor =
    latestScore >= 80
      ? colors.success
      : latestScore >= 60
      ? colors.warning
      : colors.destructive;

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  };

  return (
    <View>
      <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
        <Path
          d={areaD}
          fill={scoreColor}
          opacity={0.08}
        />
        <Path
          d={pathD}
          stroke={scoreColor}
          strokeWidth={2.5}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {data.map((d, i) => (
          <Circle
            key={i}
            cx={getX(i)}
            cy={getY(d.score)}
            r={4}
            fill={i === data.length - 1 ? scoreColor : colors.card}
            stroke={scoreColor}
            strokeWidth={2}
          />
        ))}
        {data.length <= 7 &&
          data.map((d, i) => (
            <SvgText
              key={`label-${i}`}
              x={getX(i)}
              y={CHART_HEIGHT - 2}
              textAnchor="middle"
              fontSize={9}
              fill={colors.mutedForeground}
              fontFamily="Inter_400Regular"
            >
              {formatDate(d.date)}
            </SvgText>
          ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 80,
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    textAlign: "center",
  },
});
