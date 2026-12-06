import { Platform } from "react-native";

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onDone?: () => void;
  onError?: () => void;
}

const getExpoSpeech = (): any => {
  try {
    return require("expo-speech");
  } catch {
    return null;
  }
};

export const stopSpeech = (): void => {
  try {
    const g = globalThis as any;
    const synth = g?.window?.speechSynthesis;
    if (Platform.OS === "web" && synth) {
      synth.cancel();
      return;
    }
    const Speech = getExpoSpeech();
    if (Speech?.stop) {
      Speech.stop();
    }
  } catch {
    // No-op in environments without TTS
  }
};

export const speakText = (text: string, options: SpeakOptions = {}): void => {
  const { rate = 1.0, pitch = 1.0, onStart, onDone, onError } = options;
  if (!text.trim()) return;

  stopSpeech();

  try {
    const g = globalThis as any;
    const synth = g?.window?.speechSynthesis;
    const Utterance = g?.SpeechSynthesisUtterance;
    if (Platform.OS === "web" && synth && Utterance) {
      const utterance = new Utterance(text);
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.onstart = () => onStart?.();
      utterance.onend = () => onDone?.();
      utterance.onerror = () => onError?.();
      synth.speak(utterance);
      return;
    }

    const Speech = getExpoSpeech();
    if (Speech?.speak) {
      onStart?.();
      Speech.speak(text, {
        language: "en-US",
        rate,
        pitch,
        onDone: () => onDone?.(),
        onStopped: () => onDone?.(),
        onError: () => onError?.(),
      });
      return;
    }
  } catch {
    onError?.();
  }
};
