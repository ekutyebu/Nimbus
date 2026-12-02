import { Platform } from "react-native";
import * as Haptics from "expo-haptics";

export type SoundKind = "correct" | "wrong" | "complete";

const SOUND_ASSETS: Record<SoundKind, number> = {
  correct: require("../assets/sounds/correct.wav"),
  wrong: require("../assets/sounds/wrong.wav"),
  complete: require("../assets/sounds/complete.wav"),
};

let sharedWebCtx: any = null;
let nativePlayers: Partial<Record<SoundKind, any>> = {};
let audioModeConfigured = false;

function getWebAudioContext(): any {
  const g = globalThis as any;
  const AudioCtx = g.AudioContext || g.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedWebCtx) {
    sharedWebCtx = new AudioCtx();
  }
  if (sharedWebCtx.state === "suspended" && typeof sharedWebCtx.resume === "function") {
    sharedWebCtx.resume().catch(() => {});
  }
  return sharedWebCtx;
}

function playWebTone(
  freq: number,
  durationSec: number,
  type: "sine" | "triangle" = "sine",
  delaySec = 0,
  volume = 0.22
) {
  try {
    const ctx = getWebAudioContext();
    if (!ctx) return;
    const startAt = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startAt);
    gain.gain.setValueAtTime(volume, startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + durationSec);
  } catch {
    // ignore audio errors in headless/test environments
  }
}

async function playNativeSound(kind: SoundKind, comboCount: number): Promise<void> {
  try {
    const expoAudio = require("expo-audio");
    if (!audioModeConfigured && typeof expoAudio.setAudioModeAsync === "function") {
      audioModeConfigured = true;
      await expoAudio.setAudioModeAsync({ playsInSilentMode: true });
    }

    let player = nativePlayers[kind];
    if (!player && typeof expoAudio.createAudioPlayer === "function") {
      player = expoAudio.createAudioPlayer(SOUND_ASSETS[kind]);
      nativePlayers[kind] = player;
    }
    if (!player) return;

    const step = Math.max(0, Math.min(comboCount - 1, 6));
    if (kind === "correct" && typeof player.setPlaybackRate === "function") {
      player.setPlaybackRate(Math.pow(1.04, step));
    }
    if (typeof player.seekTo === "function") {
      await player.seekTo(0);
    }
    if (typeof player.play === "function") {
      player.play();
    }
  } catch {
    // ignore native audio errors in test/headless environments
  }
}

export function playFeedbackSound(
  kind: SoundKind,
  enabled = true,
  comboCount = 1
): void {
  if (!enabled) return;

  const step = Math.max(0, Math.min(comboCount - 1, 6));
  const multiplier = Math.pow(1.06, step);

  if (Platform.OS === "web") {
    if (kind === "correct") {
      playWebTone(987.77 * multiplier, 0.09, "sine", 0, 0.2);
      playWebTone(1318.51 * multiplier, 0.22, "sine", 0.08, 0.24);
    } else if (kind === "wrong") {
      playWebTone(293.66, 0.13, "triangle", 0, 0.22);
      playWebTone(220.0, 0.24, "triangle", 0.11, 0.22);
    } else if (kind === "complete") {
      playWebTone(523.25, 0.12, "sine", 0, 0.2);
      playWebTone(659.25, 0.12, "sine", 0.1, 0.2);
      playWebTone(783.99, 0.12, "sine", 0.2, 0.22);
      playWebTone(1046.5, 0.32, "sine", 0.3, 0.25);
    }
  } else {
    playNativeSound(kind, comboCount).catch(() => {});
  }

  if (kind === "wrong") {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  } else {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }
}
