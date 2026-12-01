import React from "react";
import { renderHook, act, waitFor } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const mockUpdateUser = jest.fn().mockResolvedValue(undefined);

jest.mock("../UserContext", () => ({
  useUser: () => ({
    user: {
      userId: "u1",
      name: "Tester",
      email: "t@nimbus.dev",
      mode: "service",
      level: 1,
      xp: 0,
      streakDays: 0,
      lastActiveDate: new Date().toISOString(),
      boosters: { doubleXp: 0, streakProtectors: 1 },
      badges: [],
      adventuresCompleted: [],
      dailyGoal: 10,
      notificationsEnabled: true,
      hearts: 3,
    },
    addXP: jest.fn(),
    updateUser: mockUpdateUser,
  }),
}));

import { LessonProvider, useLesson } from "../LessonContext";

describe("LessonContext Spaced Repetition Mistakes", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("records, increments, and resolves mistakes while awarding +1 Heart", async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <LessonProvider>{children}</LessonProvider>
    );
    const { result } = renderHook(() => useLesson(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.recordMistake("s3_lesson_1", 2, "What does S3 stand for?");
    });
    expect(result.current.mistakes).toHaveLength(1);
    expect(result.current.mistakes[0].mistakeCount).toBe(1);

    await act(async () => {
      await result.current.recordMistake("s3_lesson_1", 2, "What does S3 stand for?");
    });
    expect(result.current.mistakes[0].mistakeCount).toBe(2);

    await act(async () => {
      await result.current.resolveMistake("s3_lesson_1", 2);
    });
    expect(result.current.mistakes).toHaveLength(0);
    expect(mockUpdateUser).toHaveBeenCalledWith({ hearts: 4 });
  });
});
