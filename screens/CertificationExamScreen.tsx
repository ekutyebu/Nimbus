import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import { lessons, getLessonsByRole } from "../data/lessons";
import { useTheme } from "../contexts/ThemeContext";
import { useUser } from "../contexts/UserContext";
import DuolingoButton from "../components/DuolingoButton";

type Props = NativeStackScreenProps<RootStackParamList, "CertificationExam">;

interface ExamQuestion {
  id: string;
  service: string;
  question: string;
  options: string[];
  correctAnswer: string;
}

const EXAM_DURATION_SECONDS = 300;
const MAX_QUESTIONS = 10;

const CertificationExamScreen: React.FC<Props> = ({ route, navigation }) => {
  const { roleId, title } = route.params;
  const { colors } = useTheme();
  const { addXP } = useUser();

  const questions: ExamQuestion[] = useMemo(() => {
    const poolLessons = roleId ? getLessonsByRole(roleId) : lessons;
    const source = poolLessons.length > 0 ? poolLessons : lessons;
    const extracted: ExamQuestion[] = [];
    for (const l of source) {
      for (let i = 0; i < l.content.length; i++) {
        const item = l.content[i];
        if (item.type === "quiz" && item.question && item.options && item.correctAnswer) {
          extracted.push({
            id: `${l.lessonId}_${i}`,
            service: l.service.toUpperCase(),
            question: item.question,
            options: item.options,
            correctAnswer: item.correctAnswer,
          });
        }
      }
    }
    return extracted.slice(0, MAX_QUESTIONS);
  }, [roleId]);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION_SECONDS);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted]);

  const handleSubmit = async () => {
    setSubmitted(true);
    const correctCount = questions.filter((q) => answers[q.id] === q.correctAnswer).length;
    if (correctCount > 0) {
      await addXP(correctCount * 15);
    }
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const correctCount = questions.filter((q) => answers[q.id] === q.correctAnswer).length;
  const scorePct = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  // Domain breakdown by AWS service
  const domainBreakdown = useMemo(() => {
    const map: Record<string, { correct: number; total: number }> = {};
    for (const q of questions) {
      if (!map[q.service]) map[q.service] = { correct: 0, total: 0 };
      map[q.service].total += 1;
      if (answers[q.id] === q.correctAnswer) map[q.service].correct += 1;
    }
    return Object.entries(map);
  }, [questions, answers]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={26} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
          {title || "AWS Practice Exam"}
        </Text>
        <View style={styles.timerBadge}>
          <Ionicons name="time-outline" size={16} color="#FF9900" />
          <Text style={styles.timerText}>
            {mins}:{secs}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {submitted ? (
          <View style={[styles.resultCard, { backgroundColor: colors.card }]}>
            <Ionicons
              name={scorePct >= 70 ? "trophy" : "school"}
              size={52}
              color={scorePct >= 70 ? "#58CC02" : "#FF9900"}
            />
            <Text style={[styles.resultTitle, { color: colors.text }]}>
              {scorePct >= 70 ? "Exam Passed!" : "Keep Practicing!"}
            </Text>
            <Text style={[styles.resultScore, { color: colors.accent }]}>{scorePct}%</Text>
            <Text style={[styles.resultSub, { color: colors.textSecondary }]}>
              {correctCount} of {questions.length} correct • +{correctCount * 15} XP
            </Text>

            <View style={{ width: "100%", marginVertical: 16, gap: 8 }}>
              <Text style={[styles.domainHeading, { color: colors.text }]}>
                Domain Breakdown
              </Text>
              {domainBreakdown.map(([svc, stat]) => (
                <View key={svc} style={styles.domainRow}>
                  <Text style={{ color: colors.text, fontWeight: "700" }}>{svc}</Text>
                  <Text style={{ color: colors.textSecondary }}>
                    {stat.correct}/{stat.total}
                  </Text>
                </View>
              ))}
            </View>

            <DuolingoButton
              title="Back to Path"
              variant="primary"
              onPress={() => navigation.goBack()}
            />
          </View>
        ) : (
          <>
            {questions.map((q, idx) => (
              <View key={q.id} style={[styles.qCard, { backgroundColor: colors.card }]}>
                <Text style={styles.qMeta}>
                  Q{idx + 1} • {q.service}
                </Text>
                <Text style={[styles.qText, { color: colors.text }]}>{q.question}</Text>
                {q.options.map((opt) => {
                  const selected = answers[q.id] === opt;
                  return (
                    <TouchableOpacity
                      key={opt}
                      onPress={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                      style={[
                        styles.optBtn,
                        { borderColor: selected ? "#1CB0F6" : colors.border },
                        selected && { backgroundColor: "rgba(28, 176, 246, 0.14)" },
                      ]}
                    >
                      <Text style={{ color: colors.text, fontSize: 14 }}>{opt}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}

            <DuolingoButton
              title="Submit Exam"
              variant="accent"
              onPress={handleSubmit}
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default CertificationExamScreen;

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "800",
  },
  timerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 153, 0, 0.16)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  timerText: {
    color: "#FF9900",
    fontWeight: "800",
    fontSize: 14,
  },
  qCard: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
  },
  qMeta: {
    color: "#FF9900",
    fontSize: 11,
    fontWeight: "800",
    marginBottom: 6,
  },
  qText: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },
  optBtn: {
    borderWidth: 2,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  resultCard: {
    borderRadius: 18,
    padding: 24,
    alignItems: "center",
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: "800",
    marginTop: 12,
  },
  resultScore: {
    fontSize: 44,
    fontWeight: "900",
    marginVertical: 6,
  },
  resultSub: {
    fontSize: 14,
  },
  domainHeading: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 4,
  },
  domainRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
});
