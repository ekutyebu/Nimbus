import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  enqueueSyncOperation,
  flushSyncQueue,
  readSyncQueue,
  dispatchOrQueueSync,
} from "../syncQueue";
import * as apiClient from "../apiClient";

describe("Offline-to-Online Sync Queue", () => {
  const originalEnv = process.env.EXPO_PUBLIC_API_URL;

  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.restoreAllMocks();
  });

  afterAll(() => {
    process.env.EXPO_PUBLIC_API_URL = originalEnv;
  });

  it("coalesces consecutive user_patch operations for the same user", async () => {
    await enqueueSyncOperation({
      type: "user_patch",
      userId: "u1",
      payload: { xp: 100 },
    });
    await enqueueSyncOperation({
      type: "user_patch",
      userId: "u1",
      payload: { gems: 525 },
    });

    const queue = await readSyncQueue();
    expect(queue).toHaveLength(1);
    expect(queue[0].payload).toEqual({ xp: 100, gems: 525 });
  });

  it("queues when offline and flushes when API comes back online", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://nimbus-api.onrender.com";

    const spy = jest
      .spyOn(apiClient, "apiFetch")
      .mockResolvedValueOnce({ ok: false, status: 0, error: "Network error" })
      .mockResolvedValueOnce({ ok: true, status: 200, data: {} });

    const immediate = await dispatchOrQueueSync({
      type: "user_patch",
      userId: "u1",
      payload: { xp: 150 },
    });
    expect(immediate).toBe(false);
    expect(await readSyncQueue()).toHaveLength(1);

    const flushed = await flushSyncQueue();
    expect(flushed).toEqual({ flushed: 1, remaining: 0 });
    expect(await readSyncQueue()).toHaveLength(0);
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
