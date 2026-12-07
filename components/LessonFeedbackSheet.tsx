import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import DuolingoButton from "./DuolingoButton";

interface LessonFeedbackSheetProps {
  visible: boolean;
  isCorrect: boolean;
  correctAnswer?: string;
  explanation?: string;
  sourceUrl?: string;
  comboCount?: number;
  onContinue: () => void;
  continueLabel?: string;
}

const LessonFeedbackSheet: React.FC<LessonFeedbackSheetProps> = ({
  visible,
  isCorrect,
  correctAnswer,
  explanation,
  sourceUrl,
  comboCount = 0,
  onContinue,
  continueLabel = "Continue",
}) => {
  const translateY = useSharedValue(260);
  const [showCorrectExplanation, setShowCorrectExplanation] = useState(false);

  useEffect(() => {
    if (visible) {
      setShowCorrectExplanation(false);
    }
    translateY.value = withSpring(visible ? 0 : 260, {
      damping: 20,
      stiffness: 220,
    });
  }, [visible, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!visible) return null;

  return (
    <Animated.View
      testID="lesson-feedback-sheet"
      style={[
        styles.sheet,
        isCorrect ? styles.sheetCorrect : styles.sheetIncorrect,
        animatedStyle,
      ]}
    >
      <View style={styles.headerRow}>
        <Ionicons
          name={isCorrect ? "checkmark-circle" : "close-circle"}
          size={28}
          color={isCorrect ? "#58CC02" : "#FF4B4B"}
        />
        <Text
          style={[
            styles.title,
            { color: isCorrect ? "#58CC02" : "#FF4B4B" },
          ]}
        >
          {isCorrect ? "Nicely done!" : "Not quite!"}
        </Text>
        {isCorrect && comboCount >= 2 && (
          <View style={styles.comboBadge}>
            <Text style={styles.comboText}>🔥 {comboCount} in a row</Text>
          </View>
        )}
      </View>

      {!isCorrect && correctAnswer ? (
        <View style={styles.answerBox}>
          <Text style={styles.answerLabel}>Correct answer:</Text>
          <Text style={styles.answerText}>{correctAnswer}</Text>
        </View>
      ) : null}

      {explanation && (!isCorrect || showCorrectExplanation) ? (
        <Text style={styles.explanation}>{explanation}</Text>
      ) : null}

      {isCorrect && explanation && !showCorrectExplanation ? (
        <TouchableOpacity
          onPress={() => setShowCorrectExplanation(true)}
          style={styles.explainBtn}
        >
          <Ionicons name="bulb-outline" size={15} color="#58CC02" />
          <Text style={styles.explainBtnText}>EXPLAIN MY ANSWER</Text>
        </TouchableOpacity>
      ) : null}

      {sourceUrl ? (
        <TouchableOpacity
          onPress={() => Linking.openURL(sourceUrl).catch(() => {})}
          style={styles.docsLink}
        >
          <Ionicons name="open-outline" size={15} color="#7CE8F4" />
          <Text style={styles.docsLinkText}>Read Official AWS Docs</Text>
        </TouchableOpacity>
      ) : null}

      <View style={styles.buttonContainer}>
        <DuolingoButton
          title={continueLabel}
          variant={isCorrect ? "primary" : "danger"}
          onPress={onContinue}
          testID="feedback-continue-button"
        />
      </View>
    </Animated.View>
  );
};

export default LessonFeedbackSheet;

const styles = StyleSheet.create({
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 28,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 2,
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: -4 },
    shadowRadius: 10,
    elevation: 12,
  },
  sheetCorrect: {
    backgroundColor: "#112B18",
    borderTopColor: "#58CC02",
  },
  sheetIncorrect: {
    backgroundColor: "#2F1518",
    borderTopColor: "#FF4B4B",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    flex: 1,
  },
  comboBadge: {
    backgroundColor: "rgba(255, 153, 0, 0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  comboText: {
    color: "#FF9900",
    fontSize: 12,
    fontWeight: "800",
  },
  answerBox: {
    marginBottom: 8,
  },
  answerLabel: {
    color: "#FF8A8A",
    fontSize: 13,
    fontWeight: "700",
  },
  answerText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
    marginTop: 2,
  },
  explanation: {
    color: "#D8DEE9",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 10,
  },
  docsLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  docsLinkText: {
    color: "#7CE8F4",
    fontSize: 13,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  explainBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "rgba(88, 204, 2, 0.5)",
    backgroundColor: "rgba(88, 204, 2, 0.12)",
    marginBottom: 12,
  },
  explainBtnText: {
    color: "#58CC02",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.4,
  },
  buttonContainer: {
    marginTop: 8,
  },
});
