import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Progress from "react-native-progress";
import { useNavigation } from "@react-navigation/native";
import { useUser } from "../contexts/UserContext";
import { useTheme } from "../contexts/ThemeContext";
import { playFeedbackSound } from "../utils/soundUtils";
import DuolingoButton from "../components/DuolingoButton";
import NimbusMascot from "../components/NimbusMascot";
import ConfettiBurst from "../components/ConfettiBurst";
import { PLACEMENT_QUESTIONS, getPlacementTier } from "../utils/placementQuiz";

const PlacementQuizScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user, updateUser } = useUser();
  const { colors, theme } = useTheme();
  const isDark = theme === "dark";

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = PLACEMENT_QUESTIONS[index];
  const isCorrect = selected === current.correctAnswer;

  const handleCheck = () => {
    if (!selected || checked) return;
    setChecked(true);
    const right = selected === current.correctAnswer;
    if (right) setCorrectCount((c) => c + 1);
    playFeedbackSound(right ? "correct" : "wrong", user?.soundEnabled !== false);
  };

  const handleNext = () => {
    if (index < PLACEMENT_QUESTIONS.length - 1) {
      setIndex((i) => i + 1);
      setSelected(null);
      setChecked(false);
    } else {
      playFeedbackSound("complete", user?.soundEnabled !== false);
      setFinished(true);
    }
  };

  const handleFinishOnboarding = async () => {
    const tier = getPlacementTier(correctCount);
    const currentXP = user?.xp ?? 0;
    const currentGems = user?.gems ?? 500;
    const nextXP = currentXP + tier.xpBonus;
    const nextLevel = Math.max(user?.level ?? 1, Math.floor(nextXP / 100) + 1);

    await updateUser({
      xp: nextXP,
      gems: currentGems + tier.gemsBonus,
      level: nextLevel,
    });

    navigation.reset({
      index: 0,
      routes: [
        {
          name: "MainApp",
          state: { routes: [{ name: "Learn" }] },
        },
      ],
    });
  };

  if (finished) {
    const tier = getPlacementTier(correctCount);
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <ConfettiBurst visible={finished} />
        <View style={styles.resultWrap}>
          <NimbusMascot
            mood="celebrating"
            message={`Placement complete! You're starting as a ${tier.label}!`}
          />
          <Text style={[styles.resultTitle, { color: colors.text }]}>{tier.label}</Text>
          <Text style={[styles.resultSub, { color: colors.textSecondary }]}>
            You answered {correctCount} of {PLACEMENT_QUESTIONS.length} AWS fundamentals correctly.
          </Text>

          <View style={styles.bonusRow}>
            <View style={[styles.bonusBox, { backgroundColor: colors.card, borderColor: "#FF9900" }]}>
              <Text style={[styles.bonusLabel, { color: "#FF9900" }]}>STARTING BONUS</Text>
              <Text style={[styles.bonusVal, { color: colors.text }]}>⚡ +{tier.xpBonus} XP</Text>
            </View>
            <View style={[styles.bonusBox, { backgroundColor: colors.card, borderColor: "#1CB0F6" }]}>
              <Text style={[styles.bonusLabel, { color: "#1CB0F6" }]}>GEM BONUS</Text>
              <Text style={[styles.bonusVal, { color: colors.text }]}>💎 +{tier.gemsBonus}</Text>
            </View>
          </View>

          <View style={{ width: "100%" }}>
            <DuolingoButton
              title="Enter Nimbus Learning Path"
              variant="primary"
              onPress={handleFinishOnboarding}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Progress.Bar
            progress={(index + 1) / PLACEMENT_QUESTIONS.length}
            width={null}
            height={10}
            color="#FF9900"
            unfilledColor={colors.border}
            borderWidth={0}
            borderRadius={999}
          />
        </View>
        <Text style={[styles.stepCounter, { color: colors.textSecondary }]}>
          {index + 1}/{PLACEMENT_QUESTIONS.length}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.topicTag, { color: "#1CB0F6" }]}>
          PLACEMENT CHECK • {current.topic.toUpperCase()}
        </Text>

        <View style={{ marginBottom: 16 }}>
          <NimbusMascot
            message={current.question}
            accentColor="#FF9900"
            mood={checked ? (isCorrect ? "happy" : "sad") : "thinking"}
          />
        </View>

        <View style={{ gap: 10 }}>
          {current.options.map((opt) => {
            const isPicked = selected === opt;
            const isAnswer = opt === current.correctAnswer;
            let borderColor = colors.border;
            let bgColor = colors.card;

            if (checked) {
              if (isAnswer) {
                borderColor = "#58CC02";
                bgColor = isDark ? "rgba(88, 204, 2, 0.16)" : "#EEFCE3";
              } else if (isPicked) {
                borderColor = "#FF4B4B";
                bgColor = isDark ? "rgba(255, 75, 75, 0.16)" : "#FFEAEA";
              }
            } else if (isPicked) {
              borderColor = "#1CB0F6";
              bgColor = isDark ? "rgba(28, 176, 246, 0.14)" : "#EAF7FF";
            }

            return (
              <TouchableOpacity
                key={opt}
                disabled={checked}
                onPress={() => setSelected(opt)}
                style={[styles.optBtn, { borderColor, backgroundColor: bgColor }]}
              >
                <Text style={[styles.optText, { color: colors.text }]}>{opt}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {checked && (
          <View
            style={[
              styles.explainBox,
              {
                backgroundColor: colors.card,
                borderColor: isCorrect ? "#58CC02" : "#FF4B4B",
              },
            ]}
          >
            <Text style={[styles.explainTitle, { color: isCorrect ? "#58CC02" : "#FF4B4B" }]}>
              {isCorrect ? "Spot on!" : "Good to know:"}
            </Text>
            <Text style={[styles.explainBody, { color: colors.textSecondary }]}>
              {current.explanation}
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        {!checked ? (
          <DuolingoButton
            title="Check Answer"
            variant="primary"
            disabled={!selected}
            onPress={handleCheck}
          />
        ) : (
          <DuolingoButton
            title={index === PLACEMENT_QUESTIONS.length - 1 ? "See My Placement" : "Continue"}
            variant="primary"
            onPress={handleNext}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default PlacementQuizScreen;

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  closeBtn: { padding: 4 },
  stepCounter: { fontSize: 13, fontWeight: "800" },
  content: { padding: 16, paddingBottom: 32 },
  topicTag: { fontSize: 11, fontWeight: "900", letterSpacing: 0.6, marginBottom: 10 },
  optBtn: {
    borderWidth: 2,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  optText: { fontSize: 15, fontWeight: "600" },
  explainBox: {
    marginTop: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
  },
  explainTitle: { fontSize: 14, fontWeight: "800", marginBottom: 4 },
  explainBody: { fontSize: 13, lineHeight: 19 },
  footer: { padding: 16, borderTopWidth: 1 },
  resultWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  resultTitle: { fontSize: 26, fontWeight: "900", marginTop: 14 },
  resultSub: { fontSize: 14, textAlign: "center", marginTop: 6, marginBottom: 22 },
  bonusRow: { flexDirection: "row", gap: 12, width: "100%", marginBottom: 24 },
  bonusBox: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 2,
    padding: 14,
    alignItems: "center",
  },
  bonusLabel: { fontSize: 11, fontWeight: "900", marginBottom: 4 },
  bonusVal: { fontSize: 20, fontWeight: "900" },
});
