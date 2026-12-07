import React, { useEffect, useState } from "react";
import { View, Text, Modal, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";
import NimbusMascot from "./NimbusMascot";
import DuolingoButton from "./DuolingoButton";
import ConfettiBurst from "./ConfettiBurst";

interface LessonCompleteOverlayProps {
  visible: boolean;
  xpEarned: number;
  gemsEarned?: number;
  accuracy: number;
  maxCombo: number;
  durationSeconds?: number;
  streakDays: number;
  streakFreezes?: number;
  lessonTitle: string;
  onFinish: () => void;
  onStartLegendary?: () => void;
}

const WEEK_DAYS = ["M", "T", "W", "T", "F", "S", "S"];

const formatDuration = (secs: number): string => {
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return `${mins}:${rem < 10 ? "0" : ""}${rem}`;
};

const LessonCompleteOverlay: React.FC<LessonCompleteOverlayProps> = ({
  visible,
  xpEarned,
  gemsEarned = 0,
  accuracy,
  maxCombo,
  durationSeconds = 0,
  streakDays,
  streakFreezes = 0,
  lessonTitle,
  onFinish,
  onStartLegendary,
}) => {
  const { colors } = useTheme();
  const [stage, setStage] = useState<"summary" | "streak" | "legendary">("summary");

  useEffect(() => {
    if (visible) {
      setStage("summary");
    }
  }, [visible]);

  const activeDays = Math.min(7, Math.max(1, streakDays));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onFinish}
    >
      <View style={styles.overlay}>
        <ConfettiBurst visible={visible} />
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: stage === "streak" ? "#FF9900" : "#58CC02",
            },
          ]}
        >
          {stage === "summary" ? (
            <>
              <NimbusMascot
                message="Lesson complete! AWSome work!"
                accentColor="#58CC02"
                mood="celebrating"
              />

              <Text style={[styles.title, { color: "#FFC800" }]}>
                Lesson Complete!
              </Text>
              <Text
                numberOfLines={2}
                style={[styles.subtitle, { color: colors.textSecondary }]}
              >
                {lessonTitle}
              </Text>

              <View style={styles.statsRow}>
                <View
                  style={[
                    styles.statBox,
                    { backgroundColor: colors.background, borderColor: "#FFC800" },
                  ]}
                >
                  <Text style={[styles.statLabel, { color: "#FFC800" }]}>
                    TOTAL XP
                  </Text>
                  <Text style={[styles.statValue, { color: colors.text }]}>
                    ⚡ +{xpEarned}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statBox,
                    { backgroundColor: colors.background, borderColor: "#58CC02" },
                  ]}
                >
                  <Text style={[styles.statLabel, { color: "#58CC02" }]}>
                    ACCURACY
                  </Text>
                  <Text style={[styles.statValue, { color: colors.text }]}>
                    🎯 {accuracy}%
                  </Text>
                </View>

                <View
                  style={[
                    styles.statBox,
                    { backgroundColor: colors.background, borderColor: "#FF9900" },
                  ]}
                >
                  <Text style={[styles.statLabel, { color: "#FF9900" }]}>
                    MAX COMBO
                  </Text>
                  <Text style={[styles.statValue, { color: colors.text }]}>
                    🔥 {maxCombo}x
                  </Text>
                </View>

                {gemsEarned > 0 && (
                  <View
                    style={[
                      styles.statBox,
                      { backgroundColor: colors.background, borderColor: "#1CB0F6" },
                    ]}
                  >
                    <Text style={[styles.statLabel, { color: "#1CB0F6" }]}>
                      GEMS EARNED
                    </Text>
                    <Text style={[styles.statValue, { color: colors.text }]}>
                      💎 +{gemsEarned}
                    </Text>
                  </View>
                )}

                {durationSeconds > 0 && (
                  <View
                    style={[
                      styles.statBox,
                      { backgroundColor: colors.background, borderColor: "#CE82FF" },
                    ]}
                  >
                    <Text style={[styles.statLabel, { color: "#CE82FF" }]}>
                      TIME
                    </Text>
                    <Text style={[styles.statValue, { color: colors.text }]}>
                      ⏱ {formatDuration(durationSeconds)}
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.buttonWrap}>
                <DuolingoButton
                  title="Continue"
                  variant="primary"
                  onPress={() => {
                    if (streakDays > 0) {
                      setStage("streak");
                    } else if (onStartLegendary) {
                      setStage("legendary");
                    } else {
                      onFinish();
                    }
                  }}
                />
              </View>
            </>
          ) : stage === "streak" ? (
            <>
              <View style={styles.flameCircle}>
                <Ionicons name="flame" size={56} color="#FF9900" />
              </View>

              <Text style={[styles.streakCount, { color: "#FF9900" }]}>
                {streakDays} Day Streak!
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Practice AWS every day so your cloud streak stays lit!
              </Text>

              {streakFreezes > 0 && (
                <View style={styles.freezePill}>
                  <Ionicons name="snow" size={14} color="#1CB0F6" />
                  <Text style={styles.freezeText}>
                    {streakFreezes} Streak Freeze{streakFreezes > 1 ? "s" : ""} Equipped
                  </Text>
                </View>
              )}

              <View
                style={[
                  styles.weekBox,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                  },
                ]}
              >
                {WEEK_DAYS.map((day, idx) => {
                  const done = idx < activeDays;
                  return (
                    <View key={`${day}-${idx}`} style={styles.dayCol}>
                      <Text style={[styles.dayLetter, { color: colors.textSecondary }]}>
                        {day}
                      </Text>
                      <View
                        style={[
                          styles.dayDot,
                          {
                            backgroundColor: done ? "#FF9900" : colors.card,
                            borderColor: done ? "#CC7A00" : colors.border,
                          },
                        ]}
                      >
                        {done && (
                          <Ionicons name="checkmark" size={16} color="#111A24" />
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>

              <View style={styles.buttonWrap}>
                <DuolingoButton
                  title="Continue"
                  variant="accent"
                  onPress={() => {
                    if (onStartLegendary) {
                      setStage("legendary");
                    } else {
                      onFinish();
                    }
                  }}
                />
              </View>
            </>
          ) : (
            <>
              <View style={[styles.flameCircle, { backgroundColor: "rgba(255, 200, 0, 0.18)" }]}>
                <Ionicons name="trophy" size={56} color="#FFC800" />
              </View>
              <Text style={[styles.title, { color: colors.text }]}>
                Prove you're a legend!
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Up the stakes on "{lessonTitle}" to earn Legendary status and +80 bonus XP!
              </Text>
              <View style={[styles.buttonWrap, { gap: 10 }]}>
                <DuolingoButton
                  title="START +80 XP"
                  variant="accent"
                  onPress={() => {
                    onStartLegendary?.();
                  }}
                />
                <DuolingoButton
                  title="MAYBE LATER"
                  variant="secondary"
                  onPress={onFinish}
                />
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default LessonCompleteOverlay;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.72)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 440,
    borderRadius: 24,
    borderWidth: 2,
    borderBottomWidth: 5,
    padding: 24,
    alignItems: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    marginTop: 6,
    marginBottom: 4,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 18,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: "row",
    width: "100%",
    gap: 8,
    marginBottom: 20,
  },
  statBox: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: "center",
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "900",
  },
  buttonWrap: {
    width: "100%",
  },
  flameCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "rgba(255, 153, 0, 0.16)",
    borderWidth: 2,
    borderColor: "#FF9900",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  streakCount: {
    fontSize: 28,
    fontWeight: "900",
    marginBottom: 6,
  },
  freezePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(28, 176, 246, 0.14)",
    borderColor: "#1CB0F6",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 14,
    gap: 5,
  },
  freezeText: {
    color: "#1CB0F6",
    fontSize: 12,
    fontWeight: "800",
  },
  weekBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  dayCol: {
    alignItems: "center",
    gap: 6,
  },
  dayLetter: {
    fontSize: 12,
    fontWeight: "800",
  },
  dayDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
});
