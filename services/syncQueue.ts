import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiFetch, isApiConfigured } from "./apiClient";

const SYNC_QUEUE_KEY = "@nimbus_sync_queue_v1";

export type SyncOperation =
  | {
      id: string;
      type: "user_patch";
      userId: string;
      payload: Record<string, unknown>;
      createdAt: string;
    }
  | {
      id: string;
      type: "lesson_complete";
      userId: string;
      payload: {
        lessonId: string;
        userId: string;
        baseXP: number;
        difficulty: string;
        score: number;
      };
      createdAt: string;
    }
  | {
      id: string;
      type: "record_mistake";
      userId: string;
      payload: { lessonId: string; stepIndex: number; question: string };
      createdAt: string;
    }
  | {
      id: string;
      type: "resolve_mistake";
      userId: string;
      payload: { lessonId: string; stepIndex: number; awardHeart?: boolean };
      createdAt: string;
    }
  | {
      id: string;
      type: "follow_user";
      userId: string;
      payload: { targetId: string };
      createdAt: string;
    }
  | {
      id: string;
      type: "unfollow_user";
      userId: string;
      payload: { targetId: string };
      createdAt: string;
    };

export type NewSyncOperation =
  | Omit<Extract<SyncOperation, { type: "user_patch" }>, "id" | "createdAt">
  | Omit<Extract<SyncOperation, { type: "lesson_complete" }>, "id" | "createdAt">
  | Omit<Extract<SyncOperation, { type: "record_mistake" }>, "id" | "createdAt">
  | Omit<Extract<SyncOperation, { type: "resolve_mistake" }>, "id" | "createdAt">
  | Omit<Extract<SyncOperation, { type: "follow_user" }>, "id" | "createdAt">
  | Omit<Extract<SyncOperation, { type: "unfollow_user" }>, "id" | "createdAt">;

const createId = () => `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

export const readSyncQueue = async (): Promise<SyncOperation[]> => {
  try {
    const raw = await AsyncStorage.getItem(SYNC_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeSyncQueue = async (queue: SyncOperation[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // Ignore storage error
  }
};

export const enqueueSyncOperation = async (op: NewSyncOperation): Promise<void> => {
  const queue = await readSyncQueue();

  // Coalesce consecutive user_patch operations for the same user
  if (op.type === "user_patch" && queue.length > 0) {
    const last = queue[queue.length - 1];
    if (last.type === "user_patch" && last.userId === op.userId) {
      queue[queue.length - 1] = {
        ...last,
        payload: { ...last.payload, ...op.payload },
        createdAt: new Date().toISOString(),
      };
      await writeSyncQueue(queue);
      return;
    }
  }

  queue.push({
    ...op,
    id: createId(),
    createdAt: new Date().toISOString(),
  } as SyncOperation);
  await writeSyncQueue(queue);
};

const executeSyncOperation = async (op: SyncOperation): Promise<{ ok: boolean; networkError: boolean }> => {
  let path = "";
  let method = "POST";
  let body: string | undefined;

  switch (op.type) {
    case "user_patch":
      path = `/users/users/${encodeURIComponent(op.userId)}`;
      method = "PATCH";
      body = JSON.stringify(op.payload);
      break;
    case "lesson_complete":
      path = `/gamification/lessons/${encodeURIComponent(op.payload.lessonId)}/complete`;
      method = "POST";
      body = JSON.stringify({
        userId: op.payload.userId,
        baseXP: op.payload.baseXP,
        difficulty: op.payload.difficulty,
        score: op.payload.score,
      });
      break;
    case "record_mistake":
      path = `/gamification/mistakes/${encodeURIComponent(op.userId)}`;
      method = "POST";
      body = JSON.stringify(op.payload);
      break;
    case "resolve_mistake":
      path = `/gamification/mistakes/${encodeURIComponent(op.userId)}/resolve`;
      method = "POST";
      body = JSON.stringify(op.payload);
      break;
    case "follow_user":
      path = `/users/users/${encodeURIComponent(op.userId)}/follow/${encodeURIComponent(op.payload.targetId)}`;
      method = "POST";
      break;
    case "unfollow_user":
      path = `/users/users/${encodeURIComponent(op.userId)}/follow/${encodeURIComponent(op.payload.targetId)}`;
      method = "DELETE";
      break;
  }

  const res = await apiFetch(path, { method, body });
  return { ok: res.ok, networkError: !res.ok && res.status === 0 };
};

let flushingPromise: Promise<{ flushed: number; remaining: number }> | null = null;

export const flushSyncQueue = async (): Promise<{ flushed: number; remaining: number }> => {
  if (flushingPromise) return flushingPromise;

  flushingPromise = (async () => {
    const queue = await readSyncQueue();
    if (queue.length === 0 || !isApiConfigured()) {
      return { flushed: 0, remaining: queue.length };
    }

    let flushed = 0;
    const remaining: SyncOperation[] = [];

    for (let i = 0; i < queue.length; i++) {
      const op = queue[i];
      const result = await executeSyncOperation(op);
      if (result.ok) {
        flushed += 1;
      } else if (result.networkError) {
        // Still offline: keep this and all subsequent operations in order
        remaining.push(...queue.slice(i));
        break;
      } else {
        // Drop permanent 4xx errors so they don't block the queue forever
      }
    }

    await writeSyncQueue(remaining);
    return { flushed, remaining: remaining.length };
  })();

  try {
    return await flushingPromise;
  } finally {
    flushingPromise = null;
  }
};

export const dispatchOrQueueSync = async (op: NewSyncOperation): Promise<boolean> => {
  if (!isApiConfigured()) {
    await enqueueSyncOperation(op);
    return false;
  }

  const fullOp: SyncOperation = {
    ...op,
    id: createId(),
    createdAt: new Date().toISOString(),
  } as SyncOperation;

  const result = await executeSyncOperation(fullOp);
  if (result.ok) {
    // Also opportunistically flush anything older in the queue
    flushSyncQueue().catch(() => {});
    return true;
  }

  if (result.networkError) {
    await enqueueSyncOperation(op);
  }
  return false;
};
