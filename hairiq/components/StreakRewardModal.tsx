import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { StreakRewardResult } from "@/context/AppContext";

const { width: W, height: H } = Dimensions.get("window");

const TIPS = [
  "💧 Hydration is the foundation of healthy hair. Your scalp loves consistency.",
  "🌿 Natural oils protect your strands — avoid over-washing to preserve them.",
  "✂️ Regular trims prevent split ends from travelling up the shaft.",
  "🧴 Deep conditioning once a week can transform brittle hair in 4 weeks.",
  "🌙 Silk pillowcases reduce friction and breakage while you sleep.",
];

const SKIP_DELAY_MS = 15000;

type Phase = "interstitial" | "reveal";

interface Props {
  visible: boolean;
  reward: StreakRewardResult | null;
  onClose: () => void;
}

function Particle({ delay, x, color }: { delay: number; x: number; color: string }) {
  const y = useRef(new Animated.Value(-20)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(y, { toValue: H * 0.6, duration: 2800, useNativeDriver: true }),
          Animated.sequence([
            Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 0, duration: 500, delay: 2000, useNativeDriver: true }),
          ]),
          Animated.sequence([
            Animated.timing(scale, { toValue: 1, duration: 400, useNativeDriver: true }),
            Animated.timing(scale, { toValue: 0.3, duration: 500, delay: 1900, useNativeDriver: true }),
          ]),
        ]),
        Animated.parallel([
          Animated.timing(y, { toValue: -20, duration: 0, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0, duration: 0, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 0.5, duration: 0, useNativeDriver: true }),
        ]),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  return (
    <Animated.View
      style={[
        styles.particle,
        { backgroundColor: color, left: x, transform: [{ translateY: y }, { scale }], opacity },
      ]}
    />
  );
}

const PARTICLE_CONFIGS = [
  { x: W * 0.1, color: "#FFD700", delay: 0 },
  { x: W * 0.25, color: "#FFF", delay: 400 },
  { x: W * 0.4, color: "#A7F3D0", delay: 800 },
  { x: W * 0.55, color: "#FFF", delay: 200 },
  { x: W * 0.7, color: "#FFD700", delay: 600 },
  { x: W * 0.85, color: "#A7F3D0", delay: 1000 },
  { x: W * 0.15, color: "#FED7AA", delay: 1200 },
  { x: W * 0.62, color: "#FED7AA", delay: 1500 },
];

function ConfettiPiece({ startX, color, delay }: { startX: number; color: string; delay: number }) {
  const y = useRef(new Animated.Value(-30)).current;
  const x = useRef(new Animated.Value(startX)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const targetX = startX + (Math.random() - 0.5) * 120;
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(y, { toValue: H * 0.5, duration: 2000, useNativeDriver: true }),
        Animated.timing(x, { toValue: targetX, duration: 2000, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0, duration: 2000, delay: 800, useNativeDriver: true }),
        Animated.timing(rotate, { toValue: 1, duration: 2000, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const spin = rotate.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "720deg"] });

  return (
    <Animated.View
      style={[
        styles.confetti,
        { backgroundColor: color, transform: [{ translateY: y }, { translateX: x }, { rotate: spin }], opacity },
      ]}
    />
  );
}

const CONFETTI_COLORS = ["#FFD700", "#FF6B6B", "#4ECDC4", "#A7F3D0", "#FED7AA", "#C4B5FD", "#FCA5A5"];
const CONFETTI_PIECES = Array.from({ length: 20 }, (_, i) => ({
  startX: (i / 20) * W - W / 2,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  delay: i * 80,
}));

export function StreakRewardModal({ visible, reward, onClose }: Props) {
  const [phase, setPhase] = useState<Phase>("interstitial");
  const [tipIndex, setTipIndex] = useState(0);
  const [skipEnabled, setSkipEnabled] = useState(false);
  const [countdown, setCountdown] = useState(Math.ceil(SKIP_DELAY_MS / 1000));
  const [showConfetti, setShowConfetti] = useState(false);

  const pulse = useRef(new Animated.Value(1)).current;
  const cardSlide = useRef(new Animated.Value(300)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const bgOpacity = useRef(new Animated.Value(1)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;
  const iconSpin = useRef(new Animated.Value(0)).current;
  const iconScale = useRef(new Animated.Value(1)).current;

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const tipTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const skipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAllTimers = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (tipTimerRef.current) clearInterval(tipTimerRef.current);
    if (skipTimerRef.current) clearTimeout(skipTimerRef.current);
  }, []);

  const revealReward = useCallback(() => {
    clearAllTimers();
    setPhase("reveal");
    setShowConfetti(true);
    Animated.parallel([
      Animated.spring(cardSlide, { toValue: 0, useNativeDriver: true, tension: 60, friction: 10 }),
      Animated.timing(cardOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, [clearAllTimers]);

  useEffect(() => {
    if (!visible) return;
    setPhase("interstitial");
    setSkipEnabled(false);
    setTipIndex(0);
    setCountdown(Math.ceil(SKIP_DELAY_MS / 1000));
    setShowConfetti(false);

    progressWidth.setValue(0);
    cardSlide.setValue(300);
    cardOpacity.setValue(0);

    Animated.timing(progressWidth, {
      toValue: 1,
      duration: SKIP_DELAY_MS,
      useNativeDriver: false,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.08, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(iconSpin, { toValue: 1, duration: 3000, useNativeDriver: true })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(iconScale, { toValue: 1.15, duration: 1200, useNativeDriver: true }),
        Animated.timing(iconScale, { toValue: 0.95, duration: 1200, useNativeDriver: true }),
      ])
    ).start();

    tipTimerRef.current = setInterval(() => {
      setTipIndex((i) => (i + 1) % TIPS.length);
    }, 3000);

    timerRef.current = setInterval(() => {
      setCountdown((c) => Math.max(0, c - 1));
    }, 1000);

    skipTimerRef.current = setTimeout(() => {
      setSkipEnabled(true);
    }, SKIP_DELAY_MS);

    return () => clearAllTimers();
  }, [visible]);

  useEffect(() => {
    if (!visible) {
      clearAllTimers();
      pulse.stopAnimation();
      iconSpin.stopAnimation();
      iconScale.stopAnimation();
      progressWidth.stopAnimation();
    }
  }, [visible]);

  const spin = iconSpin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  const barWidth = progressWidth.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });

  if (!reward) return null;

  const rewardColor = reward.type === "discount" && (reward.discountPercent ?? 0) >= 10
    ? "#FFB800"
    : reward.type === "discount"
    ? "#10B981"
    : reward.type === "streak_buffer"
    ? "#6366F1"
    : reward.type === "extra_tries"
    ? "#F59E0B"
    : "#6B7280";

  return (
    <Modal visible={visible} animationType="fade" transparent statusBarTranslucent>
      <View style={styles.overlay}>
        {phase === "interstitial" && (
          <LinearGradient
            colors={["#0D3B2E", "#1A5C42", "#0D3B2E"]}
            style={StyleSheet.absoluteFill}
          />
        )}
        {phase === "reveal" && (
          <LinearGradient
            colors={["#F0FDF4", "#ECFDF5", "#F0FDF4"]}
            style={StyleSheet.absoluteFill}
          />
        )}

        {phase === "interstitial" && (
          <>
            {PARTICLE_CONFIGS.map((p, i) => (
              <Particle key={i} x={p.x} color={p.color} delay={p.delay} />
            ))}

            <View style={styles.interstitialContent}>
              <Animated.View style={[styles.giftWrap, { transform: [{ scale: pulse }] }]}>
                <Animated.View style={{ transform: [{ rotate: spin }, { scale: iconScale }] }}>
                  <Text style={styles.giftEmoji}>🎁</Text>
                </Animated.View>
              </Animated.View>

              <Text style={styles.revealingTitle}>Revealing your reward…</Text>

              <View style={styles.tipBox}>
                <Text style={styles.tipLabel}>HAIR TIP</Text>
                <Text style={styles.tipText}>{TIPS[tipIndex]}</Text>
              </View>

              <View style={styles.progressTrack}>
                <Animated.View style={[styles.progressFill, { width: barWidth }]} />
              </View>

              <TouchableOpacity
                onPress={skipEnabled ? revealReward : undefined}
                style={[styles.skipBtn, !skipEnabled && styles.skipBtnDisabled]}
                activeOpacity={skipEnabled ? 0.7 : 1}
              >
                {skipEnabled ? (
                  <Text style={styles.skipText}>Skip →</Text>
                ) : (
                  <Text style={styles.skipCountdown}>Skip in {countdown}s</Text>
                )}
              </TouchableOpacity>
            </View>
          </>
        )}

        {phase === "reveal" && (
          <>
            {showConfetti && CONFETTI_PIECES.map((p, i) => (
              <ConfettiPiece key={i} startX={p.startX + W / 2} color={p.color} delay={p.delay} />
            ))}

            <Animated.View
              style={[
                styles.rewardCard,
                { transform: [{ translateY: cardSlide }], opacity: cardOpacity, borderColor: rewardColor },
              ]}
            >
              <View style={[styles.rewardIconBadge, { backgroundColor: rewardColor + "22" }]}>
                <Text style={styles.rewardIconEmoji}>{reward.icon}</Text>
              </View>

              <Text style={[styles.rewardType, { color: rewardColor }]}>
                {reward.type === "none" && "Keep Going!"}
                {reward.type === "extra_tries" && "Bonus Tries!"}
                {reward.type === "streak_buffer" && "Streak Shield!"}
                {reward.type === "discount" && `${reward.discountPercent}% Discount!`}
              </Text>

              <Text style={styles.rewardMessage}>{reward.message}</Text>
              <Text style={styles.rewardDetail}>{reward.detail}</Text>

              <TouchableOpacity
                style={[styles.closeBtn, { backgroundColor: rewardColor }]}
                onPress={onClose}
                activeOpacity={0.85}
              >
                <Text style={styles.closeBtnText}>Got it!</Text>
              </TouchableOpacity>
            </Animated.View>
          </>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  particle: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: 4,
    top: 0,
  },
  interstitialContent: {
    width: W * 0.85,
    alignItems: "center",
    gap: 24,
  },
  giftWrap: {
    width: 120,
    height: 120,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  giftEmoji: {
    fontSize: 80,
    textAlign: "center",
  },
  revealingTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: "#fff",
    textAlign: "center",
  },
  tipBox: {
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 14,
    padding: 16,
    width: "100%",
    gap: 6,
  },
  tipLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 1.4,
    color: "#A7F3D0",
  },
  tipText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "#fff",
    lineHeight: 20,
  },
  progressTrack: {
    width: "100%",
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.2)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
    backgroundColor: "#A7F3D0",
  },
  skipBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
  },
  skipBtnDisabled: {
    borderColor: "rgba(255,255,255,0.2)",
  },
  skipText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: "#fff",
  },
  skipCountdown: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.4)",
  },
  rewardCard: {
    width: W * 0.85,
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    gap: 12,
    borderWidth: 2,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 20 },
      android: { elevation: 12 },
      web: { boxShadow: "0 8px 40px rgba(0,0,0,0.15)" },
    }),
  },
  rewardIconBadge: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  rewardIconEmoji: {
    fontSize: 48,
    textAlign: "center",
  },
  rewardType: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    textAlign: "center",
  },
  rewardMessage: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#111",
    textAlign: "center",
    lineHeight: 22,
  },
  rewardDetail: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 19,
    marginBottom: 4,
  },
  closeBtn: {
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 4,
  },
  closeBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: "#fff",
  },
  confetti: {
    position: "absolute",
    top: 0,
    width: 10,
    height: 10,
    borderRadius: 2,
  },
});
