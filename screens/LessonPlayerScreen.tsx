import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Progress from "react-native-progress";
import * as Haptics from "expo-haptics";
import { useRoute, useNavigation } from "@react-navigation/native";
import { getLessonById } from "../data/lessons/index";
import { useLesson, calculateLessonGems } from "../contexts/LessonContext";
import { useUser } from "../contexts/UserContext";
import { useTheme } from "../contexts/ThemeContext";
import { Colors } from "../constants/colors";
import DuolingoButton from "../components/DuolingoButton";
import HeartsDisplay from "../components/HeartsDisplay";
import LessonFeedbackSheet from "../components/LessonFeedbackSheet";
import NimbusMascot from "../components/NimbusMascot";
import ConfettiBurst from "../components/ConfettiBurst";
import LessonCompleteOverlay from "../components/LessonCompleteOverlay";
import { playFeedbackSound } from "../utils/soundUtils";
import { speakText, stopSpeech } from "../utils/speechUtils";
import { computeHeartRegen, formatCountdown } from "../utils/heartRegen";

const MAX_HEARTS = 5;

const LessonPlayerScreen: React.FC = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { completeLesson, mistakes, recordMistake, resolveMistake } = useLesson();
  const { user, updateUser } = useUser();
  const { theme, colors } = useTheme();
  const isDark = theme === "dark";

  const lessonId = route.params?.lessonId || "s3_lesson_1";
  const initialStep = typeof route.params?.stepIndex === "number" ? route.params.stepIndex : 0;
  const practiceMode = Boolean(route.params?.practiceMode);
  const lesson = getLessonById(lessonId);

  const [currentStep, setCurrentStep] = useState(initialStep);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [selectedTokens, setSelectedTokens] = useState<string[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});
  const [showFeedback, setShowFeedback] = useState(false);
  const [isStepCorrect, setIsStepCorrect] = useState(false);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [comboCount, setComboCount] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [finalAccuracy, setFinalAccuracy] = useState(100);
  const [hearts, setHearts] = useState<number>(user?.hearts ?? MAX_HEARTS);
  const [showOutOfHeartsModal, setShowOutOfHeartsModal] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [xpEarned, setXpEarned] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showBoosterSplash, setShowBoosterSplash] = useState(
    () => (user?.boosters?.doubleXp ?? 0) > 0
  );
  const lessonStartRef = useRef(Date.now());

  useEffect(() => {
    if (!showBoosterSplash) return;
    const t = setTimeout(() => setShowBoosterSplash(false), 1800);
    return () => clearTimeout(t);
  }, [showBoosterSplash]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const rightOptions = useMemo(() => {
    const step = lesson?.content[currentStep];
    if (!step?.pairs) return [];
    return [...step.pairs.map((p) => p.right)].sort();
  }, [lesson, currentStep]);

  if (!lesson) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#0D1B2A" }}>
        <Text style={{ color: "#fff", textAlign: "center", marginTop: 50 }}>
          Lesson not found
        </Text>
        <ConfettiBurst visible={showFeedback && isStepCorrect && comboCount >= 2} />
    </SafeAreaView>
    );
  }

  const totalSteps = lesson.content.length;
  const currentContent = lesson.content[currentStep];
  const progress = (currentStep + 1) / totalSteps;
  const isInteractive =
    currentContent.type === "quiz" ||
    currentContent.type === "iam_bug_hunt" ||
    currentContent.type === "match_pairs" ||
    currentContent.type === "cli_builder" ||
    currentContent.type === "architecture_builder";

  const canCheck = (() => {
    if (currentContent.type === "quiz" || currentContent.type === "iam_bug_hunt") {
      return selectedOption !== null;
    }
    if (
      currentContent.type === "cli_builder" ||
      currentContent.type === "architecture_builder"
    ) {
      return selectedTokens.length > 0;
    }
    if (currentContent.type === "match_pairs") {
      return (
        Object.keys(matchedPairs).length === (currentContent.pairs?.length ?? 0)
      );
    }
    return true;
  })();

  const handleSelectPairRight = (rightVal: string) => {
    if (!selectedLeft || showFeedback) return;
    setMatchedPairs((prev) => ({ ...prev, [selectedLeft]: rightVal }));
    setSelectedLeft(null);
    Haptics.selectionAsync().catch(() => {});
  };

  const handleToggleToken = (token: string) => {
    if (showFeedback) return;
    Haptics.selectionAsync().catch(() => {});
    setSelectedTokens((prev) =>
      prev.includes(token) ? prev.filter((t) => t !== token) : [...prev, token]
    );
  };

  const handleCheckAnswer = async () => {
    if (showFeedback) return;

    let correct = false;
    if (currentContent.type === "quiz" || currentContent.type === "iam_bug_hunt") {
      correct = selectedOption === currentContent.correctAnswer;
    } else if (
      currentContent.type === "cli_builder" ||
      currentContent.type === "architecture_builder"
    ) {
      const expected = (currentContent.expectedTokens || []).join(" ");
      correct = selectedTokens.join(" ") === expected;
    } else if (currentContent.type === "match_pairs") {
      correct = (currentContent.pairs || []).every(
        (p) => matchedPairs[p.left] === p.right
      );
    }

    setIsStepCorrect(correct);
    setShowFeedback(true);

    if (correct) {
      const nextCombo = comboCount + 1;
      setCorrectAnswers((c) => c + 1);
      setComboCount(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      playFeedbackSound("correct", user?.soundEnabled ?? true, nextCombo);
      if (practiceMode) {
        resolveMistake(lessonId, currentStep).catch(() => {});
        setHearts((h) => Math.min(MAX_HEARTS, h + 1));
      }
    } else {
      setComboCount(0);
      playFeedbackSound("wrong", user?.soundEnabled ?? true);
      recordMistake(
        lessonId,
        currentStep,
        currentContent.question || lesson.title
      ).catch(() => {});
      const nextHearts = Math.max(0, hearts - 1);
      setHearts(nextHearts);
      if (user) {
        updateUser({ hearts: nextHearts }).catch(() => {});
      }
      if (nextHearts === 0) {
        setShowOutOfHeartsModal(true);
      }
    }
  };

  const handleContinue = async () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
      setSelectedOption(null);
      setSelectedTokens([]);
      setSelectedLeft(null);
      setMatchedPairs({});
      setShowFeedback(false);
    } else {
      const interactiveCount =
        lesson.content.filter(
          (c) =>
            c.type === "quiz" ||
            c.type === "iam_bug_hunt" ||
            c.type === "match_pairs" ||
            c.type === "cli_builder" ||
            c.type === "architecture_builder"
        ).length || 1;
      const score = Math.min(
        100,
        Math.round((correctAnswers / interactiveCount) * 100)
      );
      setFinalAccuracy(score);
      const earnedXP = await completeLesson(lessonId, score);
      setXpEarned(earnedXP);
      setElapsedSeconds(Math.max(1, Math.round((Date.now() - lessonStartRef.current) / 1000)));
      playFeedbackSound("complete", user?.soundEnabled ?? true);
      setShowCompletionModal(true);
    }
  };

  const handleRefillHearts = async () => {
    setHearts(MAX_HEARTS);
    setShowOutOfHeartsModal(false);
    if (user) {
      await updateUser({ hearts: MAX_HEARTS });
    }
  };

  const handleClose = () => {
    setShowCompletionModal(false);
    navigation.goBack();
  };

  const getCorrectDisplay = () => {
    if (currentContent.type === "quiz" || currentContent.type === "iam_bug_hunt") {
      return currentContent.correctAnswer;
    }
    if (currentContent.type === "cli_builder") {
      return (currentContent.expectedTokens || []).join(" ");
    }
    if (currentContent.type === "architecture_builder") {
      return (currentContent.expectedTokens || []).join(" → ");
    }
    return undefined;
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 180,
          alignItems: "center",
        }}
      >
        <View style={{ width: "100%", maxWidth: 700 }}>
        {/* Top Duolingo Bar */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            accessibilityLabel="Close lesson"
          >
            <Ionicons name="close" size={26} color={colors.textSecondary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Progress.Bar
              progress={progress}
              width={null}
              color="#58CC02"
              unfilledColor={isDark ? "#1B263B" : "#E5E7EB"}
              borderWidth={0}
              height={14}
              borderRadius={7}
            />
          </View>
          <HeartsDisplay hearts={hearts} maxHearts={MAX_HEARTS} />
        </View>

        {comboCount >= 2 && (
          <View style={styles.comboPill}>
            <Ionicons name="flame" size={14} color="#FF9900" />
            <Text style={styles.comboPillText}>
              {comboCount} IN A ROW!
            </Text>
          </View>
        )}

        <Text style={[styles.title, { color: colors.text }]}>{lesson.title}</Text>

        <View style={styles.promptMetaRow}>
          {(lesson.difficulty === "hard" || currentStep === totalSteps - 1) && isInteractive && (
            <View style={styles.hardPill}>
              <Ionicons name="barbell" size={13} color="#FF4B4B" />
              <Text style={styles.hardPillText}>HARD EXERCISE • +4 XP</Text>
            </View>
          )}

          {(currentContent.question || currentContent.text) && (
            <View style={styles.ttsRow}>
              <TouchableOpacity
                onPress={() =>
                  speakText(currentContent.question || currentContent.text || "", {
                    rate: 1.0,
                  })
                }
                style={[styles.ttsBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
                accessibilityLabel="Listen to prompt"
              >
                <Ionicons name="volume-high" size={16} color="#1CB0F6" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  speakText(currentContent.question || currentContent.text || "", {
                    rate: 0.65,
                  })
                }
                style={[styles.ttsBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
                accessibilityLabel="Listen slowly"
              >
                <Text style={{ fontSize: 13 }}>🐢</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {practiceMode && (
          <View style={styles.practicePill}>
            <Ionicons name="fitness" size={14} color="#FF4B4B" />
            <Text style={styles.practicePillText}>
              MISTAKES DRILL • +1 ❤️ PER FIX
            </Text>
          </View>
        )}

        {/* Text Block */}
        {currentContent.type === "text" && (
          <View style={styles.textContent}>
            <Text style={styles.paragraph}>{currentContent.text}</Text>
          </View>
        )}

        {/* Code Block */}
        {currentContent.type === "code" && (
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>
              {typeof currentContent.code === "string"
                ? currentContent.code
                : currentContent.code?.content}
            </Text>
          </View>
        )}

        {/* Quiz / IAM Bug-Hunt Block */}
        {(currentContent.type === "quiz" || currentContent.type === "iam_bug_hunt") && (
          <View
            style={[
              styles.quizContainer,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text
              style={[
                styles.taskKicker,
                { color: currentContent.type === "iam_bug_hunt" ? "#FF4B4B" : "#1CB0F6" },
              ]}
            >
              {currentContent.type === "iam_bug_hunt"
                ? "IAM POLICY BUG-HUNT"
                : "SELECT THE CORRECT ANSWER"}
            </Text>
            {currentContent.type === "iam_bug_hunt" && typeof currentContent.code === "string" && (
              <View style={[styles.codeBlock, { marginBottom: 12 }]}>
                <Text style={styles.codeText}>{currentContent.code}</Text>
              </View>
            )}
            <View style={{ marginBottom: 14 }}>
              <NimbusMascot
                message={currentContent.question || "Choose the best AWS answer:"}
                accentColor="#1CB0F6"
                mood={
                  showFeedback
                    ? isStepCorrect
                      ? comboCount >= 2
                        ? "celebrating"
                        : "happy"
                      : "sad"
                    : "thinking"
                }
              />
            </View>

            {currentContent.options?.map((option, idx) => {
              const isSelected = selectedOption === option;
              const isCorrect = option === currentContent.correctAnswer;
              const showCorrect = showFeedback && isCorrect;
              const showIncorrect = showFeedback && isSelected && !isCorrect;

              return (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                    isSelected && !showFeedback && styles.optionSelected,
                    showCorrect && styles.optionCorrect,
                    showIncorrect && styles.optionIncorrect,
                  ]}
                  onPress={() => {
                    if (showFeedback) return;
                    Haptics.selectionAsync().catch(() => {});
                    setSelectedOption(option);
                  }}
                  disabled={showFeedback}
                >
                  <View
                    style={[
                      styles.optionIndexBadge,
                      {
                        borderColor: isSelected
                          ? "#1CB0F6"
                          : showCorrect
                          ? "#58CC02"
                          : showIncorrect
                          ? "#FF4B4B"
                          : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionIndexText,
                        { color: isSelected ? "#1CB0F6" : colors.textSecondary },
                      ]}
                    >
                      {idx + 1}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.optionText,
                      { color: colors.text },
                      isSelected && !showFeedback && styles.optionTextSelected,
                      showCorrect && styles.optionTextCorrect,
                      showIncorrect && styles.optionTextIncorrect,
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* CLI / Architecture Builder Block */}
        {(currentContent.type === "cli_builder" ||
          currentContent.type === "architecture_builder") && (
          <View style={styles.quizContainer}>
            <Text style={styles.quizTitle}>
              {currentContent.question ||
                (currentContent.type === "architecture_builder"
                  ? "Assemble the AWS architecture in flow order:"
                  : "Build the AWS command:")}
            </Text>
            <View style={styles.tokenTray}>
              {selectedTokens.length === 0 ? (
                <Text style={styles.tokenPlaceholder}>
                  Tap tokens below in order...
                </Text>
              ) : (
                selectedTokens.map((t, i) => (
                  <TouchableOpacity
                    key={`${t}-${i}`}
                    style={styles.selectedTokenChip}
                    onPress={() => handleToggleToken(t)}
                  >
                    <Text style={styles.tokenText}>{t}</Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
            <View style={styles.tokenBank}>
              {(currentContent.tokens || []).map((token, idx) => {
                const used = selectedTokens.includes(token);
                return (
                  <TouchableOpacity
                    key={`${token}-${idx}`}
                    disabled={used || showFeedback}
                    style={[
                      styles.tokenChip,
                      used && styles.tokenChipUsed,
                    ]}
                    onPress={() => handleToggleToken(token)}
                  >
                    <Text
                      style={[
                        styles.tokenText,
                        used && { color: "transparent" },
                      ]}
                    >
                      {token}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* Match Pairs Block */}
        {currentContent.type === "match_pairs" && (
          <View style={styles.quizContainer}>
            <Text style={styles.quizTitle}>
              {currentContent.question || "Match each AWS concept:"}
            </Text>
            <View style={styles.pairsColumns}>
              <View style={styles.pairColumn}>
                {(currentContent.pairs || []).map((p) => {
                  const isSelected = selectedLeft === p.left;
                  const isMatched = Boolean(matchedPairs[p.left]);
                  return (
                    <TouchableOpacity
                      key={p.left}
                      style={[
                        styles.pairCard,
                        isSelected && styles.optionSelected,
                        isMatched && styles.pairMatched,
                      ]}
                      onPress={() => {
                        if (showFeedback) return;
                        Haptics.selectionAsync().catch(() => {});
                        setSelectedLeft(p.left);
                      }}
                    >
                      <Text style={styles.pairText}>{p.left}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <View style={styles.pairColumn}>
                {rightOptions.map((r) => {
                  const used = Object.values(matchedPairs).includes(r);
                  return (
                    <TouchableOpacity
                      key={r}
                      style={[styles.pairCard, used && styles.pairMatched]}
                      onPress={() => handleSelectPairRight(r)}
                    >
                      <Text style={styles.pairText}>{r}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
        )}
        </View>
      </ScrollView>

      {/* Bottom Action Bar (when feedback drawer is hidden) */}
      {!showFeedback && (
        <View style={styles.footerBar}>
          {isInteractive ? (
            <DuolingoButton
              title="Check"
              variant="primary"
              disabled={!canCheck}
              onPress={handleCheckAnswer}
            />
          ) : (
            <DuolingoButton
              title={
                currentStep < totalSteps - 1 ? "Continue" : "Complete Lesson"
              }
              variant="primary"
              onPress={handleContinue}
            />
          )}
        </View>
      )}

      {/* Duolingo Feedback Sheet */}
      <LessonFeedbackSheet
        visible={showFeedback}
        isCorrect={isStepCorrect}
        correctAnswer={getCorrectDisplay()}
        explanation={currentContent.explanation}
        sourceUrl={lesson.sourceUrl}
        comboCount={comboCount}
        continueLabel={
          currentStep < totalSteps - 1 ? "Continue" : "Complete Lesson"
        }
        onContinue={handleContinue}
      />

      {/* Out of Hearts Modal */}
      <Modal
        visible={showOutOfHeartsModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowOutOfHeartsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <ConfettiBurst visible={showCompletionModal} />
          <View style={styles.modalContent}>
            <Ionicons name="heart-dislike" size={56} color="#FF4B4B" />
            <Text style={styles.modalTitle}>Out of Hearts!</Text>
            <Text style={styles.modalScore}>
              Next ❤️ refills in{" "}
              {formatCountdown(
                computeHeartRegen(hearts, user?.lastHeartLostAt).nextHeartInSeconds
              )}
              , or practice your mistakes now!
            </Text>
            {mistakes.length > 0 && (
              <DuolingoButton
                title="Practice Mistakes (+1 Heart)"
                variant="accent"
                onPress={() => {
                  const first = mistakes[0];
                  setShowOutOfHeartsModal(false);
                  navigation.replace("LessonPlayer", {
                    lessonId: first.lessonId,
                    stepIndex: first.stepIndex,
                    practiceMode: true,
                  });
                }}
              />
            )}
            <DuolingoButton
              title="Refill Hearts (Free)"
              variant="primary"
              onPress={handleRefillHearts}
            />
          </View>
        </View>
      </Modal>

      {/* Duolingo 3-Stage Lesson Complete + Streak + Legendary Overlay */}
      <LessonCompleteOverlay
        visible={showCompletionModal}
        xpEarned={xpEarned}
        gemsEarned={calculateLessonGems(finalAccuracy)}
        accuracy={finalAccuracy}
        maxCombo={maxCombo}
        durationSeconds={elapsedSeconds}
        streakDays={user?.streakDays ?? 1}
        streakFreezes={user?.boosters?.streakProtectors ?? 0}
        lessonTitle={lesson.title}
        onFinish={handleClose}
        onStartLegendary={() => {
          setShowCompletionModal(false);
          navigation.replace("LessonPlayer", {
            lessonId: lesson.lessonId,
            practiceMode: true,
          });
        }}
      />

      {/* 2x XP Booster Splash */}
      <Modal
        visible={showBoosterSplash}
        transparent
        animationType="fade"
        onRequestClose={() => setShowBoosterSplash(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowBoosterSplash(false)}
          style={styles.modalOverlay}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.card, borderColor: "#CE82FF", borderWidth: 2 }]}>
            <NimbusMascot
              mood="celebrating"
              message="2x XP Boost Active! Earn double XP for this AWS lesson!"
              accentColor="#CE82FF"
            />
          </View>
        </TouchableOpacity>
      </Modal>
      <ConfettiBurst visible={showFeedback && isStepCorrect && comboCount >= 2} />
    </SafeAreaView>
  );
};

export default LessonPlayerScreen;

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
    gap: 12,
  },
  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 16,
  },
  practicePill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "rgba(255, 75, 75, 0.16)",
    borderColor: "#FF4B4B",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 14,
    gap: 6,
  },
  practicePillText: {
    color: "#FF4B4B",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.4,
  },
  promptMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    gap: 8,
  },
  hardPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255, 75, 75, 0.14)",
    borderColor: "#FF4B4B",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  hardPillText: {
    color: "#FF4B4B",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.4,
  },
  ttsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  ttsBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  textContent: {
    marginBottom: 20,
  },
  paragraph: {
    color: "#D8DEE9",
    fontSize: 17,
    lineHeight: 26,
    marginBottom: 16,
  },
  codeBlock: {
    backgroundColor: "#0F172A",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#334155",
    marginBottom: 20,
  },
  codeText: {
    color: "#7CE8F4",
    fontFamily: "monospace",
    fontSize: 13,
    lineHeight: 20,
  },
  quizContainer: {
    marginTop: 8,
    backgroundColor: "#1B263B",
    borderRadius: 18,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
  },
  comboPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "rgba(255, 153, 0, 0.16)",
    borderColor: "#FF9900",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 10,
    gap: 5,
  },
  comboPillText: {
    color: "#FF9900",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.4,
  },
  taskKicker: {
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  quizTitle: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 18,
    marginBottom: 16,
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#14213D",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: "#26354D",
    marginBottom: 12,
  },
  optionIndexBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  optionIndexText: {
    fontSize: 12,
    fontWeight: "900",
  },
  optionSelected: {
    borderColor: "#1CB0F6",
    backgroundColor: "rgba(28, 176, 246, 0.14)",
  },
  optionCorrect: {
    borderColor: "#58CC02",
    backgroundColor: "#0A2F1C",
  },
  optionIncorrect: {
    borderColor: "#FF4B4B",
    backgroundColor: "#2B1A1A",
  },
  optionText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  optionTextSelected: {
    color: "#1CB0F6",
  },
  optionTextCorrect: {
    color: "#58CC02",
  },
  optionTextIncorrect: {
    color: "#FF4B4B",
  },
  tokenTray: {
    minHeight: 58,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#26354D",
    backgroundColor: "#0F172A",
    padding: 10,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
    alignItems: "center",
  },
  tokenPlaceholder: {
    color: "#64748B",
    fontSize: 14,
  },
  tokenBank: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tokenChip: {
    backgroundColor: "#14213D",
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: "#26354D",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tokenChipUsed: {
    backgroundColor: "#1E293B",
    borderColor: "#1E293B",
  },
  selectedTokenChip: {
    backgroundColor: "#1CB0F6",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tokenText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  pairsColumns: {
    flexDirection: "row",
    gap: 10,
  },
  pairColumn: {
    flex: 1,
    gap: 10,
  },
  pairCard: {
    backgroundColor: "#14213D",
    borderRadius: 12,
    padding: 12,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: "#26354D",
  },
  pairMatched: {
    borderColor: "#58CC02",
    backgroundColor: "rgba(88, 204, 2, 0.14)",
  },
  pairText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
  footerBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
    backgroundColor: "#0D1B2A",
    borderTopWidth: 1,
    borderTopColor: "#1B263B",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#1B263B",
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
    width: "85%",
    gap: 12,
  },
  modalTitle: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
  },
  modalXP: {
    color: Colors.accent,
    fontSize: 44,
    fontWeight: "900",
  },
  modalScore: {
    color: "#D8DEE9",
    fontSize: 15,
    textAlign: "center",
    marginBottom: 8,
  },
});
