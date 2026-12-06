import { apiFetch, isApiConfigured } from "./apiClient";
import { dispatchOrQueueSync } from "./syncQueue";
import { lessons as localLessons } from "../data/lessons";
import { Lesson } from "../types/lesson";
import { LeaderboardEntry } from "../types/leaderboard";

export const getLessons = async (service?: string): Promise<Lesson[]> => {
  if (isApiConfigured()) {
    const query = service ? `?service=${encodeURIComponent(service)}` : "";
    const res = await apiFetch<{ lessons: Lesson[] }>(`/content/lessons${query}`);
    if (res.ok && res.data?.lessons?.length) {
      return res.data.lessons;
    }
  }
  return service
    ? localLessons.filter((l) => l.service === service)
    : localLessons;
};

export const syncLessonCompletion = async (payload: {
  lessonId: string;
  userId: string;
  baseXP: number;
  difficulty: string;
  score: number;
}) => {
  await dispatchOrQueueSync({
    type: "lesson_complete",
    userId: payload.userId,
    payload,
  });
  return null;
};

export const syncUserProfile = async (
  userId: string,
  updates: Record<string, unknown>
) => {
  await dispatchOrQueueSync({
    type: "user_patch",
    userId,
    payload: updates,
  });
  return null;
};

export const fetchRemoteUserProfile = async (userId: string) => {
  if (!isApiConfigured()) return null;
  const res = await apiFetch<Record<string, unknown>>(
    `/users/users/${encodeURIComponent(userId)}`
  );
  return res.ok ? res.data ?? null : null;
};

export const fetchRemoteFriends = async (userId: string) => {
  if (!isApiConfigured()) return null;
  const res = await apiFetch<{
    followers: string[];
    following: string[];
    friends: string[];
  }>(`/users/users/${encodeURIComponent(userId)}/friends`);
  return res.ok ? res.data ?? null : null;
};

export const followUserRemote = async (userId: string, targetId: string) => {
  return dispatchOrQueueSync({
    type: "follow_user",
    userId,
    payload: { targetId },
  });
};

export const unfollowUserRemote = async (userId: string, targetId: string) => {
  return dispatchOrQueueSync({
    type: "unfollow_user",
    userId,
    payload: { targetId },
  });
};

export const fetchRemoteLeaderboard = async (
  limit = 20
): Promise<LeaderboardEntry[] | null> => {
  if (!isApiConfigured()) return null;
  const res = await apiFetch<{ entries: LeaderboardEntry[] }>(
    `/gamification/leaderboard?limit=${limit}`
  );
  return res.ok && res.data?.entries ? res.data.entries : null;
};

export const fetchRemoteNotifications = async (userId: string) => {
  if (!isApiConfigured()) return null;
  const res = await apiFetch<{ notifications: any[] }>(
    `/notifications/notifications/${encodeURIComponent(userId)}`
  );
  return res.ok && res.data?.notifications ? res.data.notifications : null;
};

export const recordMistakeRemote = async (
  userId: string,
  payload: { lessonId: string; stepIndex: number; question: string }
) => {
  await dispatchOrQueueSync({
    type: "record_mistake",
    userId,
    payload,
  });
  return null;
};

export const resolveMistakeRemote = async (
  userId: string,
  payload: { lessonId: string; stepIndex: number; awardHeart?: boolean }
) => {
  await dispatchOrQueueSync({
    type: "resolve_mistake",
    userId,
    payload,
  });
  return null;
};

export const verifyAdventureResource = async (
  adventureId: string,
  payload: { userId: string; service: string; resourceName: string }
) => {
  if (!isApiConfigured()) {
    return {
      verified: false,
      message: "Set EXPO_PUBLIC_API_URL to verify live resources against LocalStack.",
    };
  }
  const res = await apiFetch<{ verified: boolean; message: string }>(
    `/gamification/adventures/${encodeURIComponent(adventureId)}/verify`,
    { method: "POST", body: JSON.stringify(payload) }
  );
  return res.ok && res.data
    ? res.data
    : { verified: false, message: res.error || "Verification request failed" };
};
