import React from "react";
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

            {lessons.map((lesson, idx) => {
              const cliStep = lesson.content.find((s) => s.type === "cli_builder");
              const tipStep = lesson.content.find((s) => s.explanation || s.text);
              const tipText =
                tipStep?.explanation ||
                tipStep?.text ||
                `${lesson.difficulty.toUpperCase()} • +${lesson.xpReward} XP`;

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
                      onPress={() => {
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

                  {cliStep?.expectedTokens && cliStep.expectedTokens.length > 0 && (
                    <View
                      style={[
                        styles.cliBox,
                        { backgroundColor: isDark ? "#0D1B2A" : "#1E293B" },
                      ]}
                    >
                      <Text style={styles.cliLabel}>AWS CLI</Text>
                      <Text style={styles.cliCode}>$ {cliStep.expectedTokens.join(" ")}</Text>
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
  cliLabel: {
    color: "#FF9900",
    fontSize: 10,
    fontWeight: "900",
    marginBottom: 3,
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
