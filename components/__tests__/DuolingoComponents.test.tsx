import React from "react";
import { render, fireEvent } from "@testing-library/react-native";

jest.mock("react-native-reanimated", () => {
  const { View } = require("react-native");
  return {
    __esModule: true,
    default: { View },
    View,
    useSharedValue: (v: any) => ({ value: v }),
    useAnimatedStyle: () => ({}),
    withSpring: (v: any) => v,
    withTiming: (v: any) => v,
    withSequence: (v: any) => v,
    withRepeat: (v: any) => v,
  };
});

jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn().mockResolvedValue(undefined),
  notificationAsync: jest.fn().mockResolvedValue(undefined),
  selectionAsync: jest.fn().mockResolvedValue(undefined),
  ImpactFeedbackStyle: { Light: "Light", Medium: "Medium" },
  NotificationFeedbackType: { Success: "Success", Error: "Error" },
}));

jest.mock("@expo/vector-icons", () => ({
  Ionicons: ({ name, ...props }: any) => {
    const { Text } = require("react-native");
    return <Text {...props}>{name}</Text>;
  },
}));

jest.mock("../../contexts/ThemeContext", () => ({
  useTheme: () => ({
    theme: "dark",
    colors: {
      background: "#0D1B2A",
      card: "#1B263B",
      text: "#FFFFFF",
      textSecondary: "#AAB4BE",
      border: "#333333",
      accent: "#FF9900",
      tabBar: "#0D1B2A",
      tabBarBorder: "#1B263B",
    },
    toggleTheme: jest.fn(),
  }),
}));

import DuolingoButton from "../DuolingoButton";
import HeartsDisplay from "../HeartsDisplay";
import LessonFeedbackSheet from "../LessonFeedbackSheet";
import DailyQuestsCard from "../DailyQuestsCard";
import FriendQuestCard from "../FriendQuestCard";
import LearningPathMap from "../LearningPathMap";
import { calculateLessonGems } from "../../contexts/LessonContext";
import { AWS_SCENARIOS, getScenarioById, getScenariosByMode } from "../../data/storiesAndAudio";
import { Lesson } from "../../types/lesson";

describe("Duolingo UI Components", () => {
  it("DuolingoButton fires onPress when enabled and ignores when disabled", () => {
    const onPress = jest.fn();
    const { getByText, rerender } = render(
      <DuolingoButton title="Check" onPress={onPress} />
    );

    fireEvent.press(getByText("Check"));
    expect(onPress).toHaveBeenCalledTimes(1);

    rerender(<DuolingoButton title="Check" onPress={onPress} disabled />);
    fireEvent.press(getByText("Check"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("HeartsDisplay renders remaining hearts count", () => {
    const { getByText } = render(<HeartsDisplay hearts={4} maxHearts={5} />);
    expect(getByText("4")).toBeTruthy();
  });

  it("LessonFeedbackSheet shows combo badge on correct answer and explanation on wrong answer", () => {
    const onContinue = jest.fn();
    const { getByText, rerender } = render(
      <LessonFeedbackSheet
        visible
        isCorrect
        comboCount={3}
        onContinue={onContinue}
      />
    );
    expect(getByText("Nicely done!")).toBeTruthy();
    expect(getByText("🔥 3 in a row")).toBeTruthy();

    fireEvent.press(getByText("Continue"));
    expect(onContinue).toHaveBeenCalledTimes(1);

    rerender(
      <LessonFeedbackSheet
        visible
        isCorrect={false}
        correctAnswer="Simple Storage Service"
        explanation="S3 stands for Simple Storage Service."
        sourceUrl="https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html"
        onContinue={onContinue}
      />
    );
    expect(getByText("Not quite!")).toBeTruthy();
    expect(getByText("Simple Storage Service")).toBeTruthy();
    expect(getByText("S3 stands for Simple Storage Service.")).toBeTruthy();
    expect(getByText("Read Official AWS Docs")).toBeTruthy();
  });

  it("DailyQuestsCard renders daily quest progress", () => {
    const { getByText } = render(
      <DailyQuestsCard dailyXP={25} lessonsCompletedToday={1} streakDays={3} />
    );
    expect(getByText("Daily Quests")).toBeTruthy();
    expect(getByText("25/50")).toBeTruthy();
    expect(getByText("1/2")).toBeTruthy();
    expect(getByText("1/1")).toBeTruthy();
  });

  it("LearningPathMap groups lessons into units and triggers onSelectLesson", () => {
    const mockLessons: Lesson[] = [
      {
        lessonId: "s3_1",
        title: "Intro to S3",
        service: "s3",
        roles: ["solutions_architect"],
        durationSeconds: 180,
        difficulty: "easy",
        xpReward: 50,
        isAdventure: false,
        content: [],
      },
      {
        lessonId: "s3_2",
        title: "S3 Buckets",
        service: "s3",
        roles: ["solutions_architect"],
        durationSeconds: 180,
        difficulty: "medium",
        xpReward: 75,
        isAdventure: false,
        content: [],
      },
    ];
    const onSelectLesson = jest.fn();
    const { getByText, getByTestId } = render(
      <LearningPathMap
        lessons={mockLessons}
        isLessonCompleted={(id) => id === "s3_1"}
        onSelectLesson={onSelectLesson}
      />
    );

    expect(getByText("SECTION 1, UNIT 1")).toBeTruthy();
    expect(getByText("START")).toBeTruthy();
    fireEvent.press(getByTestId("path-node-s3_2"));
    expect(onSelectLesson).not.toHaveBeenCalled();
    fireEvent.press(getByTestId("popover-start-s3_2"));
    expect(onSelectLesson).toHaveBeenCalledWith(mockLessons[1]);
  });

  it("FriendQuestCard renders squad progress, nudge, and claim states", () => {
    const onNudge = jest.fn();
    const onClaim = jest.fn();
    const { getByText, rerender } = render(
      <FriendQuestCard
        userLessons={2}
        partnerLessons={5}
        targetLessons={10}
        onNudge={onNudge}
        onClaim={onClaim}
      />
    );

    expect(getByText("FRIEND QUEST")).toBeTruthy();
    expect(getByText("7/10")).toBeTruthy();
    fireEvent.press(getByText("Nudge Partner"));
    expect(onNudge).toHaveBeenCalledTimes(1);

    rerender(
      <FriendQuestCard
        userLessons={5}
        partnerLessons={5}
        targetLessons={10}
        onNudge={onNudge}
        onClaim={onClaim}
      />
    );
    expect(getByText("10/10")).toBeTruthy();
    fireEvent.press(getByText("CLAIM REWARD"));
    expect(onClaim).toHaveBeenCalledTimes(1);
  });

  it("calculateLessonGems awards base gems plus bonus for >=90% accuracy", () => {
    expect(calculateLessonGems(0)).toBe(10);
    expect(calculateLessonGems(80)).toBe(20);
    expect(calculateLessonGems(100)).toBe(35);
  });

  it("AWS_SCENARIOS provides story, audio, and roleplay scenarios with valid questions", () => {
    expect(getScenariosByMode("story").length).toBeGreaterThanOrEqual(2);
    expect(getScenariosByMode("audio").length).toBeGreaterThanOrEqual(2);
    expect(getScenariosByMode("roleplay").length).toBeGreaterThanOrEqual(2);
    expect(getScenarioById("story_s3_leak")?.turns.length).toBeGreaterThanOrEqual(4);
    for (const s of AWS_SCENARIOS) {
      for (const t of s.turns) {
        if (t.question) {
          expect(t.question.correctIndex).toBeGreaterThanOrEqual(0);
          expect(t.question.correctIndex).toBeLessThan(t.question.options.length);
        }
      }
    }
  });
});
