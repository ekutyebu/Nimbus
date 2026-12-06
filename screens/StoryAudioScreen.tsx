import React, { useEffect, useMemo, useRef, useState } from "react";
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
import * as Haptics from "expo-haptics";
import { useNavigation, useRoute } from "@react-navigation/native";
import {
  AWS_SCENARIOS,
  AwsScenario,
  ScenarioMode,
  getScenarioById,
  getScenariosByMode,
} from "../data/storiesAndAudio";
import { useTheme } from "../contexts/ThemeContext";
import { useUser } from "../contexts/UserContext";
import { speakText, stopSpeech } from "../utils/speechUtils";
import { playFeedbackSound } from "../utils/soundUtils";
import DuolingoButton from "../components/DuolingoButton";
import NimbusMascot from "../components/NimbusMascot";
import ConfettiBurst from "../components/ConfettiBurst";

const MODE_LABELS: Record<ScenarioMode, string> = {
  story: "AWS STORY",
  audio: "CLOUD RADIO",
  roleplay: "SEV-1 ROLEPLAY",
};

const StoryAudioScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { colors, theme } = useTheme();
  const isDark = theme === "dark";
  const { user, addXP, addGems } = useUser();

  const initialMode: ScenarioMode = route.params?.mode || "story";
  const initialScenarioId: string | undefined = route.params?.scenarioId;

  const [selectedScenario, setSelectedScenario] = useState<AwsScenario | null>(() => {
    if (initialScenarioId) {
      return getScenarioById(initialScenarioId) || AWS_SCENARIOS[0];
    }
    const matching = getScenariosByMode(initialMode);
    return matching[0] || AWS_SCENARIOS[0];
  });

  const [turnIndex, setTurnIndex] = useState(0);
  const [answeredTurns, setAnsweredTurns] = useState<Record<string, number>>({});
  const [autoSpeak, setAutoSpeak] = useState(user?.soundEnabled !== false);
  const [speechRate, setSpeechRate] = useState<1.0 | 1.25>(1.0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [rewarded, setRewarded] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  const scrollRef = useRef<any>(null);

  const visibleTurns = useMemo(() => {
    if (!selectedScenario) return [];
    return selectedScenario.turns.slice(0, turnIndex + 1);
  }, [selectedScenario, turnIndex]);

  const currentTurn = selectedScenario?.turns[turnIndex];
  const currentQuestion = currentTurn?.question;
  const currentAnswer = currentTurn ? answeredTurns[currentTurn.id] : undefined;
  const canAdvance = !currentQuestion || currentAnswer !== undefined;

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  useEffect(() => {
    if (!selectedScenario || completed || showPicker) return;
    const turn = selectedScenario.turns[turnIndex];
    if (turn && autoSpeak) {
      speakText(turn.text, {
        rate: speechRate,
        onStart: () => setIsSpeaking(true),
        onDone: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    }
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [turnIndex, selectedScenario?.id, autoSpeak, speechRate, completed, showPicker]);

  const resetForScenario = (scenario: AwsScenario) => {
    stopSpeech();
    setSelectedScenario(scenario);
    setTurnIndex(0);
    setAnsweredTurns({});
    setCompleted(false);
    setRewarded(false);
    setShowPicker(false);
  };

  const handleSelectOption = (turnId: string, optionIdx: number, correctIdx: number) => {
    if (answeredTurns[turnId] !== undefined) return;
    setAnsweredTurns((prev) => ({ ...prev, [turnId]: optionIdx }));
    const isRight = optionIdx === correctIdx;
    playFeedbackSound(isRight ? "correct" : "wrong", user?.soundEnabled !== false);
    Haptics.notificationAsync(
      isRight
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error
    ).catch(() => {});
  };

  const handleAdvance = async () => {
    if (!selectedScenario || !canAdvance) return;

    if (turnIndex < selectedScenario.turns.length - 1) {
      setTurnIndex((prev) => prev + 1);
      return;
    }

    stopSpeech();
    setCompleted(true);
    playFeedbackSound("complete", user?.soundEnabled !== false);

    if (!rewarded) {
      setRewarded(true);
      try {
        await addXP(selectedScenario.xpReward);
        await addGems(selectedScenario.gemsReward);
      } catch {
        // Ignore offline/storage failures
      }
    }
  };

  if (!selectedScenario) {
    return null;
  }

  const progressRatio = (turnIndex + 1) / selectedScenario.turns.length;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {/* Top Bar */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => {
            stopSpeech();
            navigation.goBack();
          }}
          style={styles.iconBtn}
        >
          <Ionicons name="close" size={26} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.progressWrap}>
          <Progress.Bar
            progress={completed ? 1 : progressRatio}
            width={null}
            height={10}
            color={selectedScenario.accentColor}
            unfilledColor={colors.border}
            borderWidth={0}
            borderRadius={999}
          />
        </View>

        <TouchableOpacity
          onPress={() => setShowPicker((prev) => !prev)}
          style={[styles.switchBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
        >
          <Ionicons name="albums-outline" size={16} color={colors.text} />
          <Text style={[styles.switchText, { color: colors.text }]}>All</Text>
        </TouchableOpacity>
      </View>

      {/* Audio & Mode Controls */}
      <View style={[styles.controlBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={[styles.modePill, { backgroundColor: selectedScenario.accentColor }]}>
          <Text style={styles.modePillText}>{MODE_LABELS[selectedScenario.mode]}</Text>
        </View>

        <View style={styles.audioActions}>
          <TouchableOpacity
            onPress={() => {
              if (currentTurn) {
                speakText(currentTurn.text, {
                  rate: speechRate,
                  onStart: () => setIsSpeaking(true),
                  onDone: () => setIsSpeaking(false),
                  onError: () => setIsSpeaking(false),
                });
              }
            }}
            style={[styles.miniBtn, { borderColor: colors.border }]}
          >
            <Ionicons
              name={isSpeaking ? "volume-high" : "play"}
              size={14}
              color="#1CB0F6"
            />
            <Text style={[styles.miniBtnText, { color: colors.text }]}>Replay</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setSpeechRate((r) => (r === 1.0 ? 1.25 : 1.0))}
            style={[styles.miniBtn, { borderColor: colors.border }]}
          >
            <Text style={[styles.miniBtnText, { color: colors.text }]}>{speechRate}x</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              if (autoSpeak) stopSpeech();
              setAutoSpeak((v) => !v);
            }}
            style={[
              styles.miniBtn,
              {
                borderColor: autoSpeak ? "#58CC02" : colors.border,
                backgroundColor: autoSpeak ? "rgba(88, 204, 2, 0.14)" : "transparent",
              },
            ]}
          >
            <Ionicons
              name={autoSpeak ? "mic" : "mic-off"}
              size={14}
              color={autoSpeak ? "#58CC02" : colors.textSecondary}
            />
            <Text style={[styles.miniBtnText, { color: colors.text }]}>
              {autoSpeak ? "TTS On" : "Muted"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {showPicker ? (
        <ScrollView contentContainerStyle={styles.pickerContent}>
          <Text style={[styles.pickerTitle, { color: colors.text }]}>
            Choose an AWS Story, Radio, or Roleplay
          </Text>
          {AWS_SCENARIOS.map((item) => {
            const active = item.id === selectedScenario.id;
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => resetForScenario(item)}
                style={[
                  styles.pickerCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: active ? item.accentColor : colors.border,
                  },
                ]}
              >
                <View style={styles.pickerTop}>
                  <View style={[styles.modePill, { backgroundColor: item.accentColor }]}>
                    <Text style={styles.modePillText}>{MODE_LABELS[item.mode]}</Text>
                  </View>
                  <Text style={[styles.pickerMeta, { color: colors.textSecondary }]}>
                    {item.serviceTag} • +{item.xpReward} XP • +{item.gemsReward} 💎
                  </Text>
                </View>
                <Text style={[styles.pickerCardTitle, { color: colors.text }]}>{item.title}</Text>
                <Text style={[styles.pickerCardSub, { color: colors.textSecondary }]}>
                  {item.subtitle}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      ) : completed ? (
        <View style={styles.completeWrap}>
          <ConfettiBurst visible={completed} />
          <NimbusMascot
            mood="celebrating"
            message="Scenario mastered! Great AWS instincts!"
          />
          <Text style={[styles.completeTitle, { color: colors.text }]}>
            Scenario Complete!
          </Text>
          <Text style={[styles.completeSub, { color: colors.textSecondary }]}>
            {selectedScenario.title}
          </Text>

          <View style={styles.rewardRow}>
            <View style={[styles.rewardBox, { backgroundColor: colors.card, borderColor: "#FF9900" }]}>
              <Text style={[styles.rewardLabel, { color: "#FF9900" }]}>XP EARNED</Text>
              <Text style={[styles.rewardValue, { color: colors.text }]}>
                ⚡ +{selectedScenario.xpReward}
              </Text>
            </View>
            <View style={[styles.rewardBox, { backgroundColor: colors.card, borderColor: "#1CB0F6" }]}>
              <Text style={[styles.rewardLabel, { color: "#1CB0F6" }]}>GEMS EARNED</Text>
              <Text style={[styles.rewardValue, { color: colors.text }]}>
                💎 +{selectedScenario.gemsReward}
              </Text>
            </View>
          </View>

          <View style={styles.completeActions}>
            <DuolingoButton
              title="Explore More Scenarios"
              variant="secondary"
              onPress={() => setShowPicker(true)}
            />
            <DuolingoButton
              title="Back to Practice Hub"
              variant="primary"
              onPress={() => navigation.goBack()}
            />
          </View>
        </View>
      ) : (
        <>
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.chatContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.scenarioTitle, { color: colors.text }]}>
              {selectedScenario.title}
            </Text>
            <Text style={[styles.scenarioSub, { color: colors.textSecondary }]}>
              {selectedScenario.serviceTag} • {selectedScenario.durationMinutes} min
            </Text>

            {visibleTurns.map((turn) => {
              const selectedOpt = answeredTurns[turn.id];
              const q = turn.question;
              const isQuestionAnswered = selectedOpt !== undefined;

              return (
                <View key={turn.id} style={styles.turnBlock}>
                  <View
                    style={[
                      styles.bubbleCard,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <View style={styles.speakerRow}>
                      <Text style={styles.avatarText}>{turn.avatar}</Text>
                      <Text style={[styles.speakerName, { color: selectedScenario.accentColor }]}>
                        {turn.speaker}
                      </Text>
                    </View>
                    <Text style={[styles.turnText, { color: colors.text }]}>{turn.text}</Text>
                  </View>

                  {q && (
                    <View
                      style={[
                        styles.questionBox,
                        {
                          backgroundColor: isDark ? "#132238" : "#F5F9FF",
                          borderColor: "#1CB0F6",
                        },
                      ]}
                    >
                      <Text style={[styles.questionPrompt, { color: colors.text }]}>
                        {q.prompt}
                      </Text>

                      {q.options.map((opt, idx) => {
                        const isPicked = selectedOpt === idx;
                        const isCorrectOpt = idx === q.correctIndex;
                        let borderColor = colors.border;
                        let bgColor = colors.card;

                        if (isQuestionAnswered) {
                          if (isCorrectOpt) {
                            borderColor = "#58CC02";
                            bgColor = isDark ? "rgba(88, 204, 2, 0.16)" : "#EEFCE3";
                          } else if (isPicked) {
                            borderColor = "#FF4B4B";
                            bgColor = isDark ? "rgba(255, 75, 75, 0.16)" : "#FFEAEA";
                          }
                        }

                        return (
                          <TouchableOpacity
                            key={`${turn.id}_opt_${idx}`}
                            disabled={isQuestionAnswered}
                            onPress={() => handleSelectOption(turn.id, idx, q.correctIndex)}
                            style={[
                              styles.optionBtn,
                              { borderColor, backgroundColor: bgColor },
                            ]}
                          >
                            <Text style={[styles.optionText, { color: colors.text }]}>
                              {opt}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}

                      {isQuestionAnswered && (
                        <Text style={[styles.explanationText, { color: colors.textSecondary }]}>
                          💡 {q.explanation}
                        </Text>
                      )}
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
            <DuolingoButton
              title={
                !canAdvance
                  ? "Answer above to continue"
                  : turnIndex === selectedScenario.turns.length - 1
                  ? "Complete Scenario"
                  : "Continue"
              }
              variant="primary"
              disabled={!canAdvance}
              onPress={handleAdvance}
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
};

export default StoryAudioScreen;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 12,
  },
  iconBtn: {
    padding: 4,
  },
  progressWrap: {
    flex: 1,
  },
  switchBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  switchText: {
    fontSize: 12,
    fontWeight: "700",
  },
  controlBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  modePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  modePillText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.4,
  },
  audioActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  miniBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  miniBtnText: {
    fontSize: 12,
    fontWeight: "700",
  },
  chatContent: {
    padding: 16,
    paddingBottom: 32,
  },
  scenarioTitle: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 4,
  },
  scenarioSub: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 16,
  },
  turnBlock: {
    marginBottom: 14,
  },
  bubbleCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
  },
  speakerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  avatarText: {
    fontSize: 20,
  },
  speakerName: {
    fontSize: 13,
    fontWeight: "800",
  },
  turnText: {
    fontSize: 15,
    lineHeight: 22,
  },
  questionBox: {
    marginTop: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
    gap: 8,
  },
  questionPrompt: {
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 4,
  },
  optionBtn: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  optionText: {
    fontSize: 14,
    fontWeight: "600",
  },
  explanationText: {
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 4,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  pickerContent: {
    padding: 16,
    gap: 12,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 4,
  },
  pickerCard: {
    borderRadius: 16,
    borderWidth: 2,
    padding: 14,
  },
  pickerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  pickerMeta: {
    fontSize: 12,
    fontWeight: "700",
  },
  pickerCardTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 4,
  },
  pickerCardSub: {
    fontSize: 13,
  },
  completeWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  completeTitle: {
    fontSize: 24,
    fontWeight: "900",
    marginTop: 12,
  },
  completeSub: {
    fontSize: 14,
    marginTop: 4,
    marginBottom: 20,
    textAlign: "center",
  },
  rewardRow: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
    marginBottom: 24,
  },
  rewardBox: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 2,
    padding: 14,
    alignItems: "center",
  },
  rewardLabel: {
    fontSize: 11,
    fontWeight: "900",
    marginBottom: 4,
  },
  rewardValue: {
    fontSize: 20,
    fontWeight: "900",
  },
  completeActions: {
    width: "100%",
    gap: 10,
  },
});
