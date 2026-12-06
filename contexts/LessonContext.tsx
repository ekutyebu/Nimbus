import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LessonProgress } from "../types/lesson";
import { useUser } from "./UserContext";
import { validateAndUpdateStreak } from "../utils/streakUtils";
import { syncLessonCompletion, recordMistakeRemote, resolveMistakeRemote } from "../services/api";
import { computeNextReview, ReviewState } from "../utils/birdbrain";

export interface MistakeRecord {
  lessonId: string;
  stepIndex: number;
  question: string;
  mistakeCount: number;
  lastMissedAt: string;
}

type LessonContextType = {
  progress: Record<string, LessonProgress>;
  mistakes: MistakeRecord[];
  reviewSchedule: Record<string, ReviewState>;
  loading: boolean;
  completeLesson: (lessonId: string, score: number) => Promise<number>;
  isLessonCompleted: (lessonId: string) => boolean;
  getLessonProgress: (lessonId: string) => LessonProgress | undefined;
  recordMistake: (lessonId: string, stepIndex: number, question: string) => Promise<void>;
  resolveMistake: (lessonId: string, stepIndex: number) => Promise<void>;
};

const LessonContext = createContext<LessonContextType | undefined>(undefined);

const LESSON_PROGRESS_KEY = "@nimbus_lesson_progress";
const MISTAKES_STORAGE_KEY = "@nimbus_mistakes";
const BIRDBRAIN_STORAGE_KEY = "@nimbus_birdbrain_v1";

export const calculateLessonGems = (score: number): number => {
  const safeScore = Math.max(0, Math.min(100, score));
  const baseGems = Math.max(10, Math.round(safeScore * 0.25));
  const perfectBonus = safeScore >= 90 ? 10 : 0;
  return baseGems + perfectBonus;
};

export const LessonProvider = ({ children }: { children: ReactNode }) => {
  const [progress, setProgress] = useState<Record<string, LessonProgress>>({});
  const [mistakes, setMistakes] = useState<MistakeRecord[]>([]);
  const [reviewSchedule, setReviewSchedule] = useState<Record<string, ReviewState>>({});
  const [loading, setLoading] = useState(true);
  const { user, addXP, updateUser } = useUser();

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const [data, mistakesRaw, birdbrainRaw] = await Promise.all([
        AsyncStorage.getItem(LESSON_PROGRESS_KEY),
        AsyncStorage.getItem(MISTAKES_STORAGE_KEY),
        AsyncStorage.getItem(BIRDBRAIN_STORAGE_KEY),
      ]);
      if (data) {
        setProgress(JSON.parse(data));
      }
      if (mistakesRaw) {
        setMistakes(JSON.parse(mistakesRaw));
      }
      if (birdbrainRaw) {
        setReviewSchedule(JSON.parse(birdbrainRaw));
      }
    } catch (error) {
      console.error("Failed to load lesson progress:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveProgress = async (newProgress: Record<string, LessonProgress>) => {
    try {
      await AsyncStorage.setItem(LESSON_PROGRESS_KEY, JSON.stringify(newProgress));
      setProgress(newProgress);
    } catch (error) {
      console.error("Failed to save lesson progress:", error);
    }
  };

  const calculateXP = (baseXP: number, difficulty: "easy" | "medium" | "hard"): number => {
    if (!user) return baseXP;

    // Difficulty multiplier
    const difficultyMultipliers = {
      easy: 0.8,
      medium: 1.0,
      hard: 1.5,
    };
    const difficultyMultiplier = difficultyMultipliers[difficulty];

    // Streak bonus: min(streakDays, 30) * 0.01 (1% per day capped at 30%)
    const streakBonus = Math.min(user.streakDays, 30) * 0.01;

    // Booster multiplier (2x if double XP active)
    const boosterMultiplier = user.boosters.doubleXp > 0 ? 2 : 1;

    // XP formula: baseXP * difficultyMultiplier * (1 + streakBonus) * boosterMultiplier
    const totalXP = Math.floor(
      baseXP * difficultyMultiplier * (1 + streakBonus) * boosterMultiplier
    );

    return totalXP;
  };

  const completeLesson = async (lessonId: string, score: number): Promise<number> => {
    if (!user) return 0;

    console.log('=== Completing Lesson ===');
    console.log('User before update:', {
      xp: user.xp,
      level: user.level,
      streakDays: user.streakDays,
      lastActiveDate: user.lastActiveDate,
      streakProtectors: user.boosters.streakProtectors
    });

    // Get lesson data to calculate XP
    const { lessons } = require("../data/lessons");
    const lesson = lessons.find((l: any) => l.lessonId === lessonId);
    
    if (!lesson) return 0;

    const xpEarned = calculateXP(lesson.xpReward, lesson.difficulty);
    const gemsEarned = calculateLessonGems(score);

    const lessonProgress: LessonProgress = {
      lessonId,
      completed: true,
      completedAt: new Date().toISOString(),
      xpEarned,
      score,
    };

    const newProgress = {
      ...progress,
      [lessonId]: lessonProgress,
    };

    await saveProgress(newProgress);

    const nextReview = computeNextReview(lessonId, score, reviewSchedule[lessonId]);
    const nextSchedule = { ...reviewSchedule, [lessonId]: nextReview };
    setReviewSchedule(nextSchedule);
    await AsyncStorage.setItem(BIRDBRAIN_STORAGE_KEY, JSON.stringify(nextSchedule)).catch(() => {});
    
    // Calculate new XP and level
    const newXP = user.xp + xpEarned;
    const newLevel = Math.floor(newXP / 100) + 1;
    
    // Update streak
    const streakResult = validateAndUpdateStreak(
      user.lastActiveDate,
      user.streakDays,
      user.boosters.streakProtectors
    );

    console.log('Streak update result:', streakResult);

    // Combine all updates into a single call to avoid race conditions
    const updates: any = {
      xp: newXP,
      dailyXP: (user.dailyXP ?? 0) + xpEarned,
      gems: (user.gems ?? 500) + gemsEarned,
      level: newLevel,
      streakDays: streakResult.newStreakDays,
      lastActiveDate: new Date().toISOString(),
    };

    console.log('Updates to apply:', updates);

    // If streak protector was used, decrement count
    if (streakResult.streakProtectorUsed) {
      updates.boosters = {
        ...user.boosters,
        streakProtectors: user.boosters.streakProtectors - 1,
      };
    }

    // If double XP booster was used, decrement count
    if (user.boosters.doubleXp > 0) {
      updates.boosters = {
        ...updates.boosters,
        doubleXp: user.boosters.doubleXp - 1,
      };
    }

    await updateUser(updates);

    syncLessonCompletion({
      lessonId,
      userId: user.userId,
      baseXP: lesson.xpReward,
      difficulty: lesson.difficulty,
      score,
    }).catch(() => {});

    console.log('Lesson completion finished');

    return xpEarned;
  };

  const isLessonCompleted = (lessonId: string): boolean => {
    return progress[lessonId]?.completed || false;
  };

  const getLessonProgress = (lessonId: string): LessonProgress | undefined => {
    return progress[lessonId];
  };

  const recordMistake = async (lessonId: string, stepIndex: number, question: string) => {
    const existing = mistakes.find((m) => m.lessonId === lessonId && m.stepIndex === stepIndex);
    const updated: MistakeRecord[] = existing
      ? mistakes.map((m) =>
          m.lessonId === lessonId && m.stepIndex === stepIndex
            ? { ...m, mistakeCount: m.mistakeCount + 1, lastMissedAt: new Date().toISOString() }
            : m
        )
      : [
          {
            lessonId,
            stepIndex,
            question,
            mistakeCount: 1,
            lastMissedAt: new Date().toISOString(),
          },
          ...mistakes,
        ];
    setMistakes(updated);
    await AsyncStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify(updated));
    if (user) {
      recordMistakeRemote(user.userId, { lessonId, stepIndex, question }).catch(() => {});
    }
  };

  const resolveMistake = async (lessonId: string, stepIndex: number) => {
    const updated = mistakes.filter((m) => !(m.lessonId === lessonId && m.stepIndex === stepIndex));
    setMistakes(updated);
    await AsyncStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify(updated));
    if (user) {
      const nextHearts = Math.min(5, (user.hearts ?? 5) + 1);
      await updateUser({ hearts: nextHearts });
      resolveMistakeRemote(user.userId, { lessonId, stepIndex, awardHeart: true }).catch(() => {});
    }
  };

  return (
    <LessonContext.Provider
      value={{
        progress,
        mistakes,
        reviewSchedule,
        loading,
        completeLesson,
        isLessonCompleted,
        getLessonProgress,
        recordMistake,
        resolveMistake,
      }}
    >
      {children}
    </LessonContext.Provider>
  );
};

export const useLesson = () => {
  const ctx = useContext(LessonContext);
  if (!ctx) throw new Error("useLesson must be used inside LessonProvider");
  return ctx;
};
