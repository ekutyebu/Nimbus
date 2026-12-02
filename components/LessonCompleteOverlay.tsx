import React, { useEffect, useState } from "react";
import { View, Text, Modal, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";
import NimbusMascot from "./NimbusMascot";
import DuolingoButton from "./DuolingoButton";

interface LessonCompleteOverlayProps {
  visible: boolean;
  xpEarned: number;
  accuracy: number;
  maxCombo: number;
  streakDays: number;
  lessonTitle: string;
  onFinish: () => void;
}

const WEEK_DAYS = ["M", "T", "W", "T", "F", "S", "S"];

const LessonCompleteOverlay: React.FC<LessonCompleteOverlayProps> = ({
  visible,
  xpEarned,
  accuracy,
  maxCombo,
  streakDays,
  lessonTitle,
  onFinish,
}) => {
  const { colors } = useTheme();
  const [stage, setStage] = useState<"summary" | "streak">("summary");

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

              {/* Duolingo 3-Stat Breakdown Row */}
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
              </View>

              <View style={styles.buttonWrap}>
                <DuolingoButton
                  title="Continue"
                  variant="primary"
                  onPress={() => {
                    if (streakDays > 0) {
                      setStage("streak");
                    } else {
                      onFinish();
                    }
                  }}
                />
              </View>
            </>
          ) : (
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
    marginTop: 10,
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
