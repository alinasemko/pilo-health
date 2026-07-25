import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type HairType = "straight" | "wavy" | "curly" | "coily" | "bald";
export type HairConcern =
  | "dryness"
  | "oiliness"
  | "hairloss"
  | "dandruff"
  | "frizz"
  | "damage"
  | "thinning"
  | "growth";

export type FeedbackFeeling =
  | "softer"
  | "shinier"
  | "less_oily"
  | "less_frizzy"
  | "stronger"
  | "more_volume"
  | "scalp_relief"
  | "no_change"
  | "worse";

export interface FeedbackEntry {
  id: string;
  date: string;
  routineId: string;
  feelings: FeedbackFeeling[];
  note?: string;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  achievedAt: string;
  icon: string;
  category: "scan" | "routine" | "score" | "streak";
}

export interface StreakData {
  checkInStreak: number;
  routineStreak: number;
  lastCheckIn: string;
  totalCheckIns: number;
  weeklyCompletions: number;
}

export type StreakRewardType = "none" | "extra_tries" | "streak_buffer" | "discount";

export interface StreakRewardResult {
  type: StreakRewardType;
  icon: string;
  message: string;
  detail: string;
  discountPercent?: 5 | 10;
  extraTries?: number;
}

export interface StreakRewardState {
  lastClaimedAtStreak: number;
  streakBuffer: boolean;
  bonusClaimAvailable: boolean;
  activeDiscount: number;
}

export interface UserProfile {
  name: string;
  hairType: HairType;
  concerns: HairConcern[];
  scalpType: "dry" | "oily" | "normal" | "combination";
  onboardingComplete: boolean;
}

export interface HairPhoto {
  id: string;
  uri: string;
  type: "scalp" | "hair" | "overall";
  takenAt: string;
  cloudinaryUrl?: string;
  cloudinaryPublicId?: string;
}

export interface Analysis {
  id: string;
  date: string;
  score: number;
  scalpHealth: number;
  hairStrength: number;
  moisture: number;
  damage: number;
  consistency: number;
  summary: string;
  recommendations: string[];
  photos: HairPhoto[];
}

export interface RoutineStep {
  id: string;
  title: string;
  description: string;
  frequency: "daily" | "weekly" | "biweekly";
  completed: boolean;
  category: "cleanse" | "condition" | "treat" | "style" | "protect";
}

export interface WeeklyRoutine {
  id: string;
  weekStart: string;
  steps: RoutineStep[];
  completionRate: number;
  feedbackSubmitted: boolean;
}

export interface ScoreEntry {
  date: string;
  score: number;
}

export interface WeatherData {
  humidity: number;
  temperature: number;
  condition: "sunny" | "cloudy" | "rainy" | "humid" | "dry" | "windy";
  fetchedAt: string;
}

interface AppContextType {
  profile: UserProfile | null;
  analyses: Analysis[];
  currentRoutine: WeeklyRoutine | null;
  scoreHistory: ScoreEntry[];
  feedbackLog: FeedbackEntry[];
  milestones: Milestone[];
  streaks: StreakData;
  weather: WeatherData | null;
  isLoading: boolean;
  saveProfile: (profile: UserProfile) => Promise<void>;
  addAnalysis: (analysis: Analysis) => Promise<void>;
  updateRoutineStep: (stepId: string, completed: boolean) => Promise<void>;
  submitFeedback: (feedback: FeedbackEntry) => Promise<void>;
  markRoutineFeedbackSubmitted: () => Promise<void>;
  performCheckIn: () => Promise<Milestone[]>;
  latestScore: number | null;
  forecastScore: number | null;
  newMilestones: Milestone[];
  clearNewMilestones: () => void;
  savedVideoIds: string[];
  toggleSavedVideo: (id: string) => void;
  streakRewardState: StreakRewardState;
  canClaimStreakReward: boolean;
  claimStreakReward: () => StreakRewardResult;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  PROFILE: "hairiq_profile",
  ANALYSES: "hairiq_analyses",
  ROUTINE: "hairiq_routine",
  SCORE_HISTORY: "hairiq_score_history",
  FEEDBACK: "hairiq_feedback",
  MILESTONES: "hairiq_milestones",
  STREAKS: "hairiq_streaks",
  WEATHER: "hairiq_weather",
  SAVED_VIDEOS: "hairiq_saved_videos",
  STREAK_REWARD: "hairiq_streak_reward",
};

const DEFAULT_STREAK_REWARD_STATE: StreakRewardState = {
  lastClaimedAtStreak: 0,
  streakBuffer: false,
  bonusClaimAvailable: false,
  activeDiscount: 0,
};

function pickStreakReward(): StreakRewardResult {
  const r = Math.random();
  if (r < 0.25) {
    return {
      type: "none",
      icon: "💪",
      message: "You showed up — that's already a win!",
      detail: "Consistency is everything. Keep checking in and a reward awaits next week.",
    };
  } else if (r < 0.60) {
    return {
      type: "extra_tries",
      icon: "🎲",
      message: "No prize this time, but luck is coming!",
      detail: "You've earned 2 bonus spins next week. Double your chances of a big reward!",
      extraTries: 2,
    };
  } else if (r < 0.75) {
    return {
      type: "streak_buffer",
      icon: "🛡️",
      message: "Streak Shield unlocked!",
      detail: "Miss a day this week and your streak stays safe. One free pass, use it wisely.",
    };
  } else if (r < 0.90) {
    return {
      type: "discount",
      icon: "🏷️",
      message: "5% off in the Shop!",
      detail: "Enjoy 5% off products and professional consultations. Applied automatically at checkout.",
      discountPercent: 5,
    };
  } else {
    return {
      type: "discount",
      icon: "🏆",
      message: "10% off in the Shop!",
      detail: "Big reward! Enjoy 10% off all products and consultations. You've earned it.",
      discountPercent: 10,
    };
  }
}

const DEFAULT_STREAKS: StreakData = {
  checkInStreak: 0,
  routineStreak: 0,
  lastCheckIn: "",
  totalCheckIns: 0,
  weeklyCompletions: 0,
};

const ALL_MILESTONES: Omit<Milestone, "achievedAt">[] = [
  { id: "first_scan", title: "First Scan", description: "Completed your first hair analysis", icon: "camera", category: "scan" },
  { id: "scan_5", title: "Dedicated Scanner", description: "Completed 5 hair analyses", icon: "zap", category: "scan" },
  { id: "scan_10", title: "Hair Scientist", description: "Completed 10 hair analyses", icon: "award", category: "scan" },
  { id: "first_routine", title: "Routine Started", description: "Completed your first routine check", icon: "check-circle", category: "routine" },
  { id: "routine_3", title: "Habit Builder", description: "Completed 3 weekly routines", icon: "repeat", category: "routine" },
  { id: "routine_7", title: "Routine Master", description: "Completed 7 weekly routines", icon: "star", category: "routine" },
  { id: "score_60", title: "On The Rise", description: "Achieved a Hair Score of 60+", icon: "trending-up", category: "score" },
  { id: "score_75", title: "Healthy Hair", description: "Achieved a Hair Score of 75+", icon: "heart", category: "score" },
  { id: "score_90", title: "Hair Excellence", description: "Achieved a Hair Score of 90+", icon: "award", category: "score" },
  { id: "streak_3", title: "3-Day Streak", description: "Checked in 3 days in a row", icon: "flame", category: "streak" },
  { id: "streak_7", title: "Week Warrior", description: "Checked in 7 days in a row", icon: "zap", category: "streak" },
  { id: "streak_30", title: "Month Champion", description: "Maintained a 30-day check-in streak", icon: "shield", category: "streak" },
];

function checkMilestones(
  analyses: Analysis[],
  streaks: StreakData,
  earned: Milestone[]
): Milestone[] {
  const earnedIds = new Set(earned.map((m) => m.id));
  const newOnes: Milestone[] = [];
  const now = new Date().toISOString();

  const check = (id: string, condition: boolean) => {
    if (condition && !earnedIds.has(id)) {
      const def = ALL_MILESTONES.find((m) => m.id === id);
      if (def) newOnes.push({ ...def, achievedAt: now });
    }
  };

  check("first_scan", analyses.length >= 1);
  check("scan_5", analyses.length >= 5);
  check("scan_10", analyses.length >= 10);
  check("first_routine", streaks.weeklyCompletions >= 1);
  check("routine_3", streaks.weeklyCompletions >= 3);
  check("routine_7", streaks.weeklyCompletions >= 7);
  const maxScore = analyses.length > 0 ? Math.max(...analyses.map((a) => a.score)) : 0;
  check("score_60", maxScore >= 60);
  check("score_75", maxScore >= 75);
  check("score_90", maxScore >= 90);
  check("streak_3", streaks.checkInStreak >= 3);
  check("streak_7", streaks.checkInStreak >= 7);
  check("streak_30", streaks.checkInStreak >= 30);

  return newOnes;
}

function generateRoutine(profile: UserProfile): WeeklyRoutine {
  const baseSteps: RoutineStep[] = [];

  if (profile.concerns.includes("dryness") || profile.hairType === "curly" || profile.hairType === "coily") {
    baseSteps.push({ id: "1", title: "Deep Moisture Cleanse", description: "Use a sulfate-free hydrating shampoo. Massage scalp gently for 2 minutes.", frequency: "weekly", completed: false, category: "cleanse" });
    baseSteps.push({ id: "2", title: "Intensive Conditioner", description: "Apply deep conditioner from mid-lengths to ends. Leave for 10–15 minutes.", frequency: "weekly", completed: false, category: "condition" });
  } else if (profile.concerns.includes("oiliness") || profile.scalpType === "oily") {
    baseSteps.push({ id: "1", title: "Balancing Cleanse", description: "Use a clarifying shampoo. Focus on scalp, avoid over-washing ends.", frequency: "weekly", completed: false, category: "cleanse" });
    baseSteps.push({ id: "2", title: "Lightweight Conditioner", description: "Apply lightweight conditioner only to ends. Rinse thoroughly.", frequency: "weekly", completed: false, category: "condition" });
  } else {
    baseSteps.push({ id: "1", title: "Gentle Cleanse", description: "Use a balanced shampoo. Lather twice for best results.", frequency: "weekly", completed: false, category: "cleanse" });
    baseSteps.push({ id: "2", title: "Nourishing Conditioner", description: "Apply conditioner from roots to ends. Leave for 3–5 minutes.", frequency: "weekly", completed: false, category: "condition" });
  }

  if (profile.concerns.includes("hairloss") || profile.concerns.includes("thinning")) {
    baseSteps.push({ id: "3", title: "Scalp Serum Treatment", description: "Apply 5–10 drops of a growth-stimulating serum. Massage for 5 minutes.", frequency: "daily", completed: false, category: "treat" });
    baseSteps.push({ id: "4", title: "Scalp Massage", description: "Using fingertips, massage scalp in circular motions for 4 minutes to boost circulation.", frequency: "daily", completed: false, category: "treat" });
  }

  if (profile.concerns.includes("dandruff")) {
    baseSteps.push({ id: "5", title: "Anti-Dandruff Treatment", description: "Apply salicylic acid or zinc-based treatment to scalp. Leave for 5 minutes before rinsing.", frequency: "weekly", completed: false, category: "treat" });
  }

  if (profile.concerns.includes("frizz") || profile.hairType === "wavy" || profile.hairType === "curly") {
    baseSteps.push({ id: "6", title: "Frizz Shield Serum", description: "Apply an anti-humidity serum or oil to damp hair before drying. Focus on canopy.", frequency: "daily", completed: false, category: "protect" });
  }

  if (profile.concerns.includes("damage")) {
    baseSteps.push({ id: "7", title: "Protein Treatment", description: "Apply a bond-repairing protein mask. Leave for 20 minutes under a shower cap.", frequency: "biweekly", completed: false, category: "treat" });
  }

  baseSteps.push({ id: "8", title: "Heat Protection", description: "Spray heat protectant evenly before any hot tool use. Sections for even coverage.", frequency: "daily", completed: false, category: "protect" });

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());

  return { id: Date.now().toString(), weekStart: weekStart.toISOString(), steps: baseSteps, completionRate: 0, feedbackSubmitted: false };
}

async function fetchWeather(): Promise<WeatherData | null> {
  try {
    let lat = 40.7128;
    let lon = -74.0060;

    try {
      const { Platform } = await import("react-native");
      if (Platform.OS !== "web") {
        const Location = await import("expo-location");
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted") {
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
          lat = loc.coords.latitude;
          lon = loc.coords.longitude;
        }
      } else {
        await new Promise<void>((resolve, reject) => {
          navigator.geolocation?.getCurrentPosition(
            (pos) => { lat = pos.coords.latitude; lon = pos.coords.longitude; resolve(); },
            () => resolve(),
            { timeout: 3000 }
          );
          setTimeout(resolve, 3000);
        });
      }
    } catch {}

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const humidity = data.current?.relative_humidity_2m ?? 60;
    const temp = data.current?.temperature_2m ?? 20;
    const code = data.current?.weather_code ?? 0;

    let condition: WeatherData["condition"] = "sunny";
    if (humidity > 75) condition = "humid";
    else if (humidity < 35) condition = "dry";
    else if (code >= 51 && code <= 99) condition = "rainy";
    else if (code >= 1 && code <= 3) condition = "cloudy";
    else if (code === 0) condition = temp > 28 ? "sunny" : "sunny";

    return { humidity, temperature: Math.round(temp), condition, fetchedAt: new Date().toISOString() };
  } catch {
    return null;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [currentRoutine, setCurrentRoutine] = useState<WeeklyRoutine | null>(null);
  const [scoreHistory, setScoreHistory] = useState<ScoreEntry[]>([]);
  const [feedbackLog, setFeedbackLog] = useState<FeedbackEntry[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [streaks, setStreaks] = useState<StreakData>(DEFAULT_STREAKS);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [newMilestones, setNewMilestones] = useState<Milestone[]>([]);
  const [savedVideoIds, setSavedVideoIds] = useState<string[]>([]);
  const [streakRewardState, setStreakRewardState] = useState<StreakRewardState>(DEFAULT_STREAK_REWARD_STATE);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const keys = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.PROFILE),
        AsyncStorage.getItem(STORAGE_KEYS.ANALYSES),
        AsyncStorage.getItem(STORAGE_KEYS.ROUTINE),
        AsyncStorage.getItem(STORAGE_KEYS.SCORE_HISTORY),
        AsyncStorage.getItem(STORAGE_KEYS.FEEDBACK),
        AsyncStorage.getItem(STORAGE_KEYS.MILESTONES),
        AsyncStorage.getItem(STORAGE_KEYS.STREAKS),
        AsyncStorage.getItem(STORAGE_KEYS.WEATHER),
        AsyncStorage.getItem(STORAGE_KEYS.SAVED_VIDEOS),
        AsyncStorage.getItem(STORAGE_KEYS.STREAK_REWARD),
      ]);

      if (keys[0]) setProfile(JSON.parse(keys[0]));
      if (keys[1]) setAnalyses(JSON.parse(keys[1]));
      if (keys[2]) setCurrentRoutine(JSON.parse(keys[2]));
      if (keys[3]) setScoreHistory(JSON.parse(keys[3]));
      if (keys[4]) setFeedbackLog(JSON.parse(keys[4]));
      if (keys[5]) setMilestones(JSON.parse(keys[5]));
      if (keys[6]) setStreaks(JSON.parse(keys[6]));
      if (keys[7]) {
        const w = JSON.parse(keys[7]) as WeatherData;
        const stale = !w.fetchedAt || Date.now() - new Date(w.fetchedAt).getTime() > 3600000;
        if (!stale) setWeather(w);
      }
      if (keys[8]) setSavedVideoIds(JSON.parse(keys[8]));
      if (keys[9]) setStreakRewardState(JSON.parse(keys[9]));
    } catch {}
    finally {
      setIsLoading(false);
    }

    fetchWeather().then(async (w) => {
      if (w) {
        setWeather(w);
        await AsyncStorage.setItem(STORAGE_KEYS.WEATHER, JSON.stringify(w));
      }
    });
  };

  const saveProfile = useCallback(async (newProfile: UserProfile) => {
    await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(newProfile));
    setProfile(newProfile);
    const routine = generateRoutine(newProfile);
    await AsyncStorage.setItem(STORAGE_KEYS.ROUTINE, JSON.stringify(routine));
    setCurrentRoutine(routine);
  }, []);

  const addAnalysis = useCallback(async (analysis: Analysis) => {
    const updated = [analysis, ...analyses];
    await AsyncStorage.setItem(STORAGE_KEYS.ANALYSES, JSON.stringify(updated));
    setAnalyses(updated);

    const newEntry: ScoreEntry = { date: analysis.date, score: analysis.score };
    const updatedHistory = [...scoreHistory, newEntry].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    await AsyncStorage.setItem(STORAGE_KEYS.SCORE_HISTORY, JSON.stringify(updatedHistory));
    setScoreHistory(updatedHistory);

    const newOnes = checkMilestones(updated, streaks, milestones);
    if (newOnes.length > 0) {
      const allMilestones = [...milestones, ...newOnes];
      await AsyncStorage.setItem(STORAGE_KEYS.MILESTONES, JSON.stringify(allMilestones));
      setMilestones(allMilestones);
      setNewMilestones(newOnes);
    }
  }, [analyses, scoreHistory, milestones, streaks]);

  const updateRoutineStep = useCallback(async (stepId: string, completed: boolean) => {
    if (!currentRoutine) return;
    const updatedSteps = currentRoutine.steps.map((s) =>
      s.id === stepId ? { ...s, completed } : s
    );
    const completedCount = updatedSteps.filter((s) => s.completed).length;
    const completionRate = Math.round((completedCount / updatedSteps.length) * 100);
    const updated: WeeklyRoutine = { ...currentRoutine, steps: updatedSteps, completionRate };
    await AsyncStorage.setItem(STORAGE_KEYS.ROUTINE, JSON.stringify(updated));
    setCurrentRoutine(updated);
  }, [currentRoutine]);

  const submitFeedback = useCallback(async (feedback: FeedbackEntry) => {
    const updated = [feedback, ...feedbackLog];
    await AsyncStorage.setItem(STORAGE_KEYS.FEEDBACK, JSON.stringify(updated));
    setFeedbackLog(updated);
  }, [feedbackLog]);

  const markRoutineFeedbackSubmitted = useCallback(async () => {
    if (!currentRoutine) return;
    const updated: WeeklyRoutine = { ...currentRoutine, feedbackSubmitted: true };
    await AsyncStorage.setItem(STORAGE_KEYS.ROUTINE, JSON.stringify(updated));
    setCurrentRoutine(updated);

    const newWeeklyCount = streaks.weeklyCompletions + 1;
    const updatedStreaks: StreakData = { ...streaks, weeklyCompletions: newWeeklyCount };
    await AsyncStorage.setItem(STORAGE_KEYS.STREAKS, JSON.stringify(updatedStreaks));
    setStreaks(updatedStreaks);

    const newOnes = checkMilestones(analyses, updatedStreaks, milestones);
    if (newOnes.length > 0) {
      const allMilestones = [...milestones, ...newOnes];
      await AsyncStorage.setItem(STORAGE_KEYS.MILESTONES, JSON.stringify(allMilestones));
      setMilestones(allMilestones);
      setNewMilestones((prev) => [...prev, ...newOnes]);
    }
  }, [currentRoutine, streaks, analyses, milestones]);

  const performCheckIn = useCallback(async (): Promise<Milestone[]> => {
    const today = new Date().toDateString();
    if (streaks.lastCheckIn === today) return [];

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    const wasYesterday = streaks.lastCheckIn === yesterday.toDateString();
    const wasTwoDaysAgo = streaks.lastCheckIn === twoDaysAgo.toDateString();

    let newStreak: number;
    let consumedBuffer = false;
    if (wasYesterday) {
      newStreak = streaks.checkInStreak + 1;
    } else if (wasTwoDaysAgo && streakRewardState.streakBuffer) {
      newStreak = streaks.checkInStreak + 1;
      consumedBuffer = true;
    } else {
      newStreak = 1;
    }

    if (consumedBuffer) {
      const updated = { ...streakRewardState, streakBuffer: false };
      setStreakRewardState(updated);
      await AsyncStorage.setItem(STORAGE_KEYS.STREAK_REWARD, JSON.stringify(updated));
    }
    const updatedStreaks: StreakData = {
      ...streaks,
      checkInStreak: newStreak,
      lastCheckIn: today,
      totalCheckIns: streaks.totalCheckIns + 1,
    };
    await AsyncStorage.setItem(STORAGE_KEYS.STREAKS, JSON.stringify(updatedStreaks));
    setStreaks(updatedStreaks);

    const newOnes = checkMilestones(analyses, updatedStreaks, milestones);
    if (newOnes.length > 0) {
      const allMilestones = [...milestones, ...newOnes];
      await AsyncStorage.setItem(STORAGE_KEYS.MILESTONES, JSON.stringify(allMilestones));
      setMilestones(allMilestones);
      setNewMilestones((prev) => [...prev, ...newOnes]);
    }
    return newOnes;
  }, [streaks, streakRewardState, analyses, milestones]);

  const clearNewMilestones = useCallback(() => setNewMilestones([]), []);

  const claimStreakReward = useCallback((): StreakRewardResult => {
    const result = pickStreakReward();

    const updated: StreakRewardState = {
      ...streakRewardState,
      lastClaimedAtStreak: streaks.checkInStreak,
      bonusClaimAvailable: result.type === "extra_tries",
      streakBuffer: result.type === "streak_buffer" ? true : streakRewardState.streakBuffer,
      activeDiscount: result.type === "discount" ? (result.discountPercent ?? 0) : streakRewardState.activeDiscount,
    };

    setStreakRewardState(updated);
    AsyncStorage.setItem(STORAGE_KEYS.STREAK_REWARD, JSON.stringify(updated)).catch(() => {});
    return result;
  }, [streaks.checkInStreak, streakRewardState]);

  const toggleSavedVideo = useCallback(async (id: string) => {
    const updated = savedVideoIds.includes(id)
      ? savedVideoIds.filter((v) => v !== id)
      : [...savedVideoIds, id];
    setSavedVideoIds(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.SAVED_VIDEOS, JSON.stringify(updated));
  }, [savedVideoIds]);

  const canClaimStreakReward = streaks.checkInStreak >= 7 && (
    streaks.checkInStreak - streakRewardState.lastClaimedAtStreak >= 7 ||
    (streakRewardState.bonusClaimAvailable && streakRewardState.lastClaimedAtStreak > 0)
  );

  const latestScore = analyses.length > 0 ? analyses[0].score : null;

  const forecastScore = (() => {
    if (latestScore === null) return null;
    let base = latestScore;
    if (currentRoutine) base += (currentRoutine.completionRate / 100) * 6;
    if (weather) {
      if (weather.humidity > 75) base -= 3;
      else if (weather.humidity < 35) base -= 2;
      else base += 1;
    }
    return Math.min(100, Math.max(0, Math.round(base)));
  })();

  return (
    <AppContext.Provider value={{
      profile, analyses, currentRoutine, scoreHistory,
      feedbackLog, milestones, streaks, weather, isLoading,
      saveProfile, addAnalysis, updateRoutineStep,
      submitFeedback, markRoutineFeedbackSubmitted, performCheckIn,
      latestScore, forecastScore, newMilestones, clearNewMilestones,
      savedVideoIds, toggleSavedVideo,
      streakRewardState, canClaimStreakReward, claimStreakReward,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
