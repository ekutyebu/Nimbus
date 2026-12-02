export const MAX_HEARTS = 5;
export const HEART_REGEN_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes per heart

export interface HeartRegenResult {
  hearts: number;
  nextHeartInSeconds: number;
  shouldUpdate: boolean;
  nextLastHeartLostAt?: string;
}

export function computeHeartRegen(
  currentHearts: number,
  lastHeartLostAt?: string,
  nowMs: number = Date.now()
): HeartRegenResult {
  if (currentHearts >= MAX_HEARTS) {
    return {
      hearts: MAX_HEARTS,
      nextHeartInSeconds: 0,
      shouldUpdate: lastHeartLostAt !== undefined,
      nextLastHeartLostAt: undefined,
    };
  }

  if (!lastHeartLostAt) {
    return {
      hearts: currentHearts,
      nextHeartInSeconds: Math.ceil(HEART_REGEN_INTERVAL_MS / 1000),
      shouldUpdate: false,
      nextLastHeartLostAt: undefined,
    };
  }

  const lostMs = new Date(lastHeartLostAt).getTime();
  if (isNaN(lostMs)) {
    return {
      hearts: currentHearts,
      nextHeartInSeconds: Math.ceil(HEART_REGEN_INTERVAL_MS / 1000),
      shouldUpdate: false,
      nextLastHeartLostAt: lastHeartLostAt,
    };
  }

  const elapsedMs = Math.max(0, nowMs - lostMs);
  const gained = Math.floor(elapsedMs / HEART_REGEN_INTERVAL_MS);

  if (gained > 0) {
    const newHearts = Math.min(MAX_HEARTS, currentHearts + gained);
    if (newHearts >= MAX_HEARTS) {
      return {
        hearts: MAX_HEARTS,
        nextHeartInSeconds: 0,
        shouldUpdate: true,
        nextLastHeartLostAt: undefined,
      };
    }
    const remainderMs = elapsedMs % HEART_REGEN_INTERVAL_MS;
    const nextLastHeartLostAt = new Date(nowMs - remainderMs).toISOString();
    const nextHeartInSeconds = Math.max(
      1,
      Math.ceil((HEART_REGEN_INTERVAL_MS - remainderMs) / 1000)
    );
    return {
      hearts: newHearts,
      nextHeartInSeconds,
      shouldUpdate: true,
      nextLastHeartLostAt,
    };
  }

  const nextHeartInSeconds = Math.max(
    1,
    Math.ceil((HEART_REGEN_INTERVAL_MS - elapsedMs) / 1000)
  );
  return {
    hearts: currentHearts,
    nextHeartInSeconds,
    shouldUpdate: false,
    nextLastHeartLostAt: lastHeartLostAt,
  };
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}
