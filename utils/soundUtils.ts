import * as Haptics from "expo-haptics";

export type SoundKind = "correct" | "wrong" | "complete";

function playWebTone(
  freq: number,
  durationSec: number,
  type: "sine" | "triangle" | "square" | "sawtooth" = "sine"
) {
  try {
    const g = globalThis as any;
    const AudioCtx = g.AudioContext || g.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationSec);
  } catch {
    // ignore audio errors in headless/test environments
  }
}

export function playFeedbackSound(kind: SoundKind, enabled = true): void {
  if (!enabled) return;

  if (kind === "correct") {
    playWebTone(660, 0.14, "sine");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  } else if (kind === "wrong") {
    playWebTone(220, 0.2, "triangle");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  } else if (kind === "complete") {
    playWebTone(880, 0.25, "sine");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }
}
