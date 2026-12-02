import * as Haptics from "expo-haptics";

export type SoundKind = "correct" | "wrong" | "complete";

function playWebTone(
  freq: number,
  durationSec: number,
  type: "sine" | "triangle" | "square" | "sawtooth" = "sine",
  delaySec = 0
) {
  try {
    const g = globalThis as any;
    const AudioCtx = g.AudioContext || g.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const startAt = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startAt);
    gain.gain.setValueAtTime(0.08, startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + durationSec);
  } catch {
    // ignore audio errors in headless/test environments
  }
}

export function playFeedbackSound(
  kind: SoundKind,
  enabled = true,
  comboCount = 1
): void {
  if (!enabled) return;

  if (kind === "correct") {
    const step = Math.max(0, Math.min(comboCount - 1, 6));
    const freq = Math.round(660 * Math.pow(1.06, step));
    playWebTone(freq, 0.15, "sine");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  } else if (kind === "wrong") {
    playWebTone(220, 0.2, "triangle");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  } else if (kind === "complete") {
    playWebTone(523.25, 0.14, "sine", 0);
    playWebTone(659.25, 0.14, "sine", 0.1);
    playWebTone(783.99, 0.24, "sine", 0.2);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }
}
