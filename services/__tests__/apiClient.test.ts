import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiFetch, getApiBaseUrl, isApiConfigured } from "../apiClient";
import { getLessons, fetchRemoteLeaderboard, syncLessonCompletion } from "../api";

describe("apiClient and api integration", () => {
  const originalEnv = process.env.EXPO_PUBLIC_API_URL;
  const originalFetch = globalThis.fetch;

  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    delete process.env.EXPO_PUBLIC_API_URL;
  });

  afterAll(() => {
    if (originalEnv !== undefined) {
      process.env.EXPO_PUBLIC_API_URL = originalEnv;
    } else {
      delete process.env.EXPO_PUBLIC_API_URL;
    }
    globalThis.fetch = originalFetch;
  });

  it("reports not configured when EXPO_PUBLIC_API_URL is unset", async () => {
    expect(getApiBaseUrl()).toBeNull();
    expect(isApiConfigured()).toBe(false);

    const res = await apiFetch("/health");
    expect(res.ok).toBe(false);
    expect(res.error).toBe("API URL not configured");
  });

  it("attaches JWT Bearer token and parses JSON when configured", async () => {
    process.env.EXPO_PUBLIC_API_URL = "http://localhost:8000/";
    await AsyncStorage.setItem(
      "@nimbus_session",
      JSON.stringify({ token: "jwt-abc", userId: "u1" })
    );

    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ status: "ok" }),
    }) as any;

    const res = await apiFetch<{ status: string }>("/health");
    expect(res.ok).toBe(true);
    expect(res.data?.status).toBe("ok");
    expect(globalThis.fetch).toHaveBeenCalledWith(
      "http://localhost:8000/health",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer jwt-abc",
        }),
      })
    );
  });

  it("falls back to local lessons when API is not configured", async () => {
    const s3Lessons = await getLessons("s3");
    expect(s3Lessons.length).toBeGreaterThan(0);
    expect(s3Lessons.every((l) => l.service === "s3")).toBe(true);

    expect(await fetchRemoteLeaderboard()).toBeNull();
    expect(
      await syncLessonCompletion({
        lessonId: "s3_lesson_1",
        userId: "u1",
        baseXP: 50,
        difficulty: "easy",
        score: 100,
      })
    ).toBeNull();
  });
});
