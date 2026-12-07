import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Lesson } from "../types/lesson";
import { useTheme } from "../contexts/ThemeContext";
import { speakText, stopSpeech } from "../utils/speechUtils";

interface UnitGuidebookModalProps {
  visible: boolean;
  onClose: () => void;
  unitIndex: number;
  service: string;
  lessons: Lesson[];
  docsUrl?: string;
  accentColor: string;
  onStartLesson: (lesson: Lesson) => void;
}

const UnitGuidebookModal: React.FC<UnitGuidebookModalProps> = ({
  visible,
  onClose,
  unitIndex,
  service,
  lessons,
  docsUrl,
  accentColor,
  onStartLesson,
}) => {
  const { theme, colors } = useTheme();
  const isDark = theme === "dark";
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) {
      stopSpeech();
      setSpeakingId(null);
    }
    return () => {
      stopSpeech();
    };
  }, [visible]);

  const handleToggleSpeak = (id: string, text: string) => {
    if (speakingId === id) {
      stopSpeech();
      setSpeakingId(null);
      return;
    }
    speakText(text, {
      onStart: () => setSpeakingId(id),
      onDone: () => setSpeakingId((curr) => (curr === id ? null : curr)),
      onError: () => setSpeakingId((curr) => (curr === id ? null : curr)),
    });
  };

  const firstExplanation = lessons
    .flatMap((l) => l.content)
    .find((s) => s.explanation)?.explanation;
  const unitExamTip =
    firstExplanation ||
    `For ${service} exam questions, match requirements to least-privilege IAM, Multi-AZ resilience, and cost-effective managed defaults.`;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
            },
          ]}
        >
          {/* Header */}
          <View style={[styles.header, { backgroundColor: accentColor }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.unitTag}>UNIT {unitIndex} GUIDEBOOK</Text>
              <Text style={styles.headerTitle}>{service} Key Concepts</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.intro, { color: colors.textSecondary }]}>
              Review core AWS architecture rules and CLI commands before starting Unit {unitIndex}.
            </Text>

            {/* Unit Exam Tip Card */}
            <View
              style={[
                styles.examTipCard,
                {
                  backgroundColor: isDark ? "#2A220E" : "#FFFBEB",
                  borderColor: "#F59E0B",
                },
              ]}
            >
              <View style={styles.examTipHeader}>
                <View style={styles.examTipBadge}>
                  <Ionicons name="bulb" size={14} color="#D97706" />
                  <Text style={styles.examTipLabel}>EXAM TIP • {service.toUpperCase()}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleToggleSpeak("unit_exam_tip", unitExamTip)}
                  style={[
                    styles.audioBtn,
                    {
                      backgroundColor:
                        speakingId === "unit_exam_tip"
                          ? "#F59E0B"
                          : "rgba(245, 158, 11, 0.16)",
                    },
                  ]}
                  accessibilityLabel="Listen to Exam Tip"
                >
                  <Ionicons
                    name={speakingId === "unit_exam_tip" ? "volume-high" : "volume-medium-outline"}
                    size={16}
                    color={speakingId === "unit_exam_tip" ? "#FFFFFF" : "#D97706"}
                  />
                </TouchableOpacity>
              </View>
              <Text
                style={[
                  styles.examTipBody,
                  { color: isDark ? "#FDE68A" : "#78350F" },
                ]}
              >
                {unitExamTip}
              </Text>
            </View>

            <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>
              KEY AWS CONCEPTS & CLI
            </Text>

            {lessons.map((lesson, idx) => {
              const cliStep = lesson.content.find((s) => s.type === "cli_builder");
              const tipStep = lesson.content.find((s) => s.explanation || s.text);
              const tipText =
                tipStep?.explanation ||
                tipStep?.text ||
                `${lesson.difficulty.toUpperCase()} • +${lesson.xpReward} XP`;
              const conceptSpeakId = `concept_${lesson.lessonId}`;
              const cliSpeakId = `cli_${lesson.lessonId}`;
              const cliCommand =
                cliStep?.expectedTokens && cliStep.expectedTokens.length > 0
                  ? cliStep.expectedTokens.join(" ")
                  : "";

              return (
                <View
                  key={lesson.lessonId}
                  style={[
                    styles.lessonCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.lessonTop}>
                    <View
                      style={[
                        styles.lessonBadge,
                        { backgroundColor: `${accentColor}22` },
                      ]}
                    >
                      <Text style={[styles.lessonBadgeText, { color: accentColor }]}>
                        {idx + 1}
                      </Text>
                    </View>
                    <Text style={[styles.lessonTitle, { color: colors.text }]}>
                      {lesson.title}
                    </Text>
                    <TouchableOpacity
                      onPress={() =>
                        handleToggleSpeak(conceptSpeakId, `${lesson.title}. ${tipText}`)
                      }
                      style={[
                        styles.audioBtn,
                        {
                          backgroundColor:
                            speakingId === conceptSpeakId
                              ? accentColor
                              : `${accentColor}18`,
                        },
                      ]}
                      accessibilityLabel={`Listen to ${lesson.title}`}
                    >
                      <Ionicons
                        name={
                          speakingId === conceptSpeakId
                            ? "volume-high"
                            : "volume-medium-outline"
                        }
                        size={16}
                        color={speakingId === conceptSpeakId ? "#FFFFFF" : accentColor}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        stopSpeech();
                        onClose();
                        onStartLesson(lesson);
                      }}
                      style={[styles.goBtn, { backgroundColor: accentColor }]}
                    >
                      <Text style={styles.goBtnText}>GO</Text>
                    </TouchableOpacity>
                  </View>

                  {!!tipText && (
                    <Text
                      numberOfLines={3}
                      style={[styles.tipText, { color: colors.textSecondary }]}
                    >
                      {tipText}
                    </Text>
                  )}

                  {!!cliCommand && (
                    <View
                      style={[
                        styles.cliBox,
                        { backgroundColor: isDark ? "#0D1B2A" : "#1E293B" },
                      ]}
                    >
                      <View style={styles.cliHeaderRow}>
                        <Text style={styles.cliLabel}>AWS CLI</Text>
                        <TouchableOpacity
                          onPress={() => handleToggleSpeak(cliSpeakId, cliCommand)}
                          style={styles.cliAudioBtn}
                          accessibilityLabel={`Listen to CLI command for ${lesson.title}`}
                        >
                          <Ionicons
                            name={
                              speakingId === cliSpeakId
                                ? "volume-high"
                                : "volume-medium-outline"
                            }
                            size={15}
                            color="#FF9900"
                          />
                        </TouchableOpacity>
                      </View>
                      <Text style={styles.cliCode}>$ {cliCommand}</Text>
                    </View>
                  )}
                </View>
              );
            })}

            {docsUrl && (
              <TouchableOpacity
                style={[styles.docsBtn, { borderColor: accentColor }]}
                onPress={() => Linking.openURL(docsUrl).catch(() => {})}
              >
                <Ionicons name="open-outline" size={18} color={accentColor} />
                <Text style={[styles.docsBtnText, { color: accentColor }]}>
                  Open Official AWS Documentation
                </Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default UnitGuidebookModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  sheet: {
    width: "100%",
    maxWidth: 680,
    maxHeight: "86%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
  },
  unitTag: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    padding: 16,
    paddingBottom: 28,
  },
  intro: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  examTipCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    padding: 14,
    marginBottom: 16,
  },
  examTipHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  examTipBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  examTipLabel: {
    color: "#D97706",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.6,
  },
  examTipBody: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "600",
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  audioBtn: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  lessonCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 14,
    marginBottom: 12,
  },
  lessonTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 6,
  },
  lessonBadge: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  lessonBadgeText: {
    fontSize: 13,
    fontWeight: "900",
  },
  lessonTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: "800",
  },
  goBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  goBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
  },
  tipText: {
    fontSize: 13,
    lineHeight: 19,
  },
  cliBox: {
    marginTop: 10,
    borderRadius: 10,
    padding: 10,
  },
  cliHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 3,
  },
  cliAudioBtn: {
    padding: 2,
  },
  cliLabel: {
    color: "#FF9900",
    fontSize: 10,
    fontWeight: "900",
  },
  cliCode: {
    color: "#E2E8F0",
    fontFamily: "monospace",
    fontSize: 12,
  },
  docsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 12,
    marginTop: 6,
    gap: 8,
  },
  docsBtnText: {
    fontSize: 14,
    fontWeight: "800",
  },
});
