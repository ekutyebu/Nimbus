import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Lesson } from "../types/lesson";
import { useTheme } from "../contexts/ThemeContext";
import NimbusMascot from "./NimbusMascot";
import UnitGuidebookModal from "./UnitGuidebookModal";

interface LearningPathMapProps {
  lessons: Lesson[];
  isLessonCompleted: (lessonId: string) => boolean;
  onSelectLesson: (lesson: Lesson) => void;
  onSelectAdventure?: (service: string) => void;
  showMascot?: boolean;
}

const SNAKE_OFFSETS = [0, -48, -74, -48, 0, 48, 74, 48];
const UNIT_SIZE = 5;

const UNIT_COLORS = [
  { bg: "#FF9900", lip: "#CC7A00" },
  { bg: "#0073BB", lip: "#005276" },
  { bg: "#232F3E", lip: "#141B24" },
  { bg: "#1D8102", lip: "#145A01" },
];

const PulsingRing: React.FC<{ color: string }> = ({ color }) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.7);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.22, { duration: 900 }),
        withTiming(1, { duration: 900 })
      ),
      -1,
      false
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.2, { duration: 900 }),
        withTiming(0.7, { duration: 900 })
      ),
      -1,
      false
    );
  }, [scale, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.pulseRing, { borderColor: color }, animatedStyle]}
    />
  );
};

const LearningPathMap: React.FC<LearningPathMapProps> = ({
  lessons,
  isLessonCompleted,
  onSelectLesson,
  onSelectAdventure,
  showMascot = false,
}) => {
  const { theme, colors } = useTheme();
  const isDark = theme === "dark";
  const [selectedUnitFilter, setSelectedUnitFilter] = useState<number | null>(null);
  const [guidebookUnitIndex, setGuidebookUnitIndex] = useState<number | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const units: { unitIndex: number; service: string; lessons: Lesson[]; docsUrl?: string }[] = [];
  for (let i = 0; i < lessons.length; i += UNIT_SIZE) {
    const slice = lessons.slice(i, i + UNIT_SIZE);
    units.push({
      unitIndex: units.length + 1,
      service: slice[0]?.service?.toUpperCase() || "AWS",
      lessons: slice,
      docsUrl: slice.find((l) => l.sourceUrl)?.sourceUrl,
    });
  }

  const visibleUnits =
    selectedUnitFilter === null
      ? units
      : units.filter((u) => u.unitIndex === selectedUnitFilter);

  const activeGuidebookUnit =
    guidebookUnitIndex !== null
      ? units.find((u) => u.unitIndex === guidebookUnitIndex)
      : undefined;

  const firstUncompletedIndex = lessons.findIndex(
    (l) => !isLessonCompleted(l.lessonId)
  );
  const activeLessonId =
    firstUncompletedIndex >= 0
      ? lessons[firstUncompletedIndex].lessonId
      : lessons[lessons.length - 1]?.lessonId;

  let globalNodeIndex = 0;

  return (
    <View style={styles.container}>
      {units.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.unitTabsRow}
        >
          <TouchableOpacity
            onPress={() => setSelectedUnitFilter(null)}
            style={[
              styles.unitTabPill,
              {
                backgroundColor: selectedUnitFilter === null ? "#FF9900" : colors.card,
                borderColor: selectedUnitFilter === null ? "#CC7A00" : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.unitTabText,
                { color: selectedUnitFilter === null ? "#111A24" : colors.textSecondary },
              ]}
            >
              All Units ({units.length})
            </Text>
          </TouchableOpacity>
          {units.map((u) => {
            const active = selectedUnitFilter === u.unitIndex;
            return (
              <TouchableOpacity
                key={`tab-${u.unitIndex}`}
                onPress={() => setSelectedUnitFilter(u.unitIndex)}
                style={[
                  styles.unitTabPill,
                  {
                    backgroundColor: active ? "#FF9900" : colors.card,
                    borderColor: active ? "#CC7A00" : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.unitTabText,
                    { color: active ? "#111A24" : colors.textSecondary },
                  ]}
                >
                  Unit {u.unitIndex}: {u.service}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {visibleUnits.map((unit) => {
        const unitPalette = UNIT_COLORS[(unit.unitIndex - 1) % UNIT_COLORS.length];

        return (
          <View key={`unit-${unit.unitIndex}`} style={styles.unitSection}>
            {unit.unitIndex > 1 && selectedUnitFilter === null && (
              <View style={styles.unitDividerRow}>
                <View style={[styles.unitDividerLine, { backgroundColor: colors.border }]} />
                <Text style={[styles.unitDividerText, { color: colors.textSecondary }]}>
                  UNIT {unit.unitIndex}
                </Text>
                <View style={[styles.unitDividerLine, { backgroundColor: colors.border }]} />
              </View>
            )}

            {/* Duolingo Unit Header Banner with Guidebook Button */}
            <View
              style={[
                styles.unitBanner,
                {
                  backgroundColor: unitPalette.bg,
                  borderBottomColor: unitPalette.lip,
                },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.unitLabel}>
                  SECTION 1, UNIT {unit.unitIndex}
                </Text>
                <Text style={styles.unitTitle}>
                  {unit.service} Mastery • {unit.lessons.length} Lessons
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setGuidebookUnitIndex(unit.unitIndex)}
                style={styles.guidebookBtn}
                accessibilityLabel="Open Unit Guidebook"
              >
                <Ionicons name="book-outline" size={18} color="#FFFFFF" />
                <Text style={styles.guidebookBtnText}>GUIDEBOOK</Text>
              </TouchableOpacity>
            </View>

            {showMascot && unit.unitIndex === 1 && (
              <View style={styles.mascotContainer}>
                <NimbusMascot
                  message={`Tap START to continue your ${unit.service} path!`}
                  accentColor={unitPalette.bg}
                />
              </View>
            )}

            {/* Duolingo JUMP HERE? fast-forward button on locked future units */}
            {unit.unitIndex > 1 &&
              unit.lessons[0] &&
              !isLessonCompleted(unit.lessons[0].lessonId) &&
              unit.lessons[0].lessonId !== activeLessonId && (
                <View style={styles.jumpHereWrap}>
                  <View
                    style={[
                      styles.jumpHerePill,
                      { backgroundColor: colors.card, borderColor: colors.border },
                    ]}
                  >
                    <Text style={styles.jumpHereText}>⚡ JUMP HERE?</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => onSelectLesson(unit.lessons[0])}
                    style={styles.jumpHereBtn}
                    accessibilityLabel={`Jump to ${unit.service} Unit ${unit.unitIndex}`}
                  >
                    <Ionicons name="play-forward" size={24} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              )}

            {/* Winding Nodes */}
            <View style={styles.nodesColumn}>
              {unit.lessons.map((lesson, lessonIdxInUnit) => {
                const idx = globalNodeIndex++;
                const offset = SNAKE_OFFSETS[idx % SNAKE_OFFSETS.length];
                const completed = isLessonCompleted(lesson.lessonId);
                const isCurrent = lesson.lessonId === activeLessonId && !completed;
                const isLocked =
                  !completed &&
                  !isCurrent &&
                  firstUncompletedIndex >= 0 &&
                  idx > firstUncompletedIndex;
                const isPopoverOpen = selectedNodeId === lesson.lessonId;
                const miniPartsCount = Math.min(5, Math.max(2, lesson.content?.length || 3));
                const xpLabel = completed
                  ? `PRACTICE +${Math.max(10, Math.round(lesson.xpReward / 2))} XP`
                  : `START +${lesson.xpReward} XP`;

                const nodeBg = completed
                  ? "#FFC800"
                  : isCurrent
                  ? unitPalette.bg
                  : isDark
                  ? "#1B263B"
                  : "#E5E7EB";
                const nodeLip = completed
                  ? "#D9A400"
                  : isCurrent
                  ? unitPalette.lip
                  : isDark
                  ? "#0F172A"
                  : "#CBD5E1";

                return (
                  <View
                    key={lesson.lessonId}
                    style={[
                      styles.nodeWrapper,
                      { transform: [{ translateX: offset }], zIndex: isPopoverOpen ? 30 : 1 },
                    ]}
                  >
                    {isCurrent && !isPopoverOpen && (
                      <View style={styles.startPill}>
                        <Text style={[styles.startPillText, { color: unitPalette.bg }]}>
                          START
                        </Text>
                      </View>
                    )}

                    <View style={styles.circleContainer}>
                      {isCurrent && <PulsingRing color={unitPalette.bg} />}
                      <TouchableOpacity
                        testID={`path-node-${lesson.lessonId}`}
                        activeOpacity={0.85}
                        onPress={() => {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(
                            () => {}
                          );
                          setSelectedNodeId((prev) =>
                            prev === lesson.lessonId ? null : lesson.lessonId
                          );
                        }}
                        style={[
                          styles.nodeCircle,
                          {
                            backgroundColor: nodeBg,
                            borderBottomColor: nodeLip,
                          },
                        ]}
                      >
                        <Ionicons
                          name={
                            completed
                              ? "checkmark"
                              : isCurrent
                              ? "star"
                              : isLocked
                              ? "lock-closed"
                              : "play"
                          }
                          size={26}
                          color={
                            completed || isCurrent
                              ? "#FFFFFF"
                              : isDark
                              ? "#94A3B8"
                              : "#64748B"
                          }
                        />
                      </TouchableOpacity>
                    </View>

                    {/* Mini sub-lesson dots inside each circle's track */}
                    <View style={styles.miniDotsRow}>
                      {Array.from({ length: miniPartsCount }).map((_, dotIdx) => {
                        const dotFilled = completed || (isCurrent && dotIdx === 0);
                        return (
                          <View
                            key={dotIdx}
                            style={[
                              styles.miniDot,
                              {
                                backgroundColor: dotFilled
                                  ? completed
                                    ? "#FFC800"
                                    : unitPalette.bg
                                  : isDark
                                  ? "#334155"
                                  : "#CBD5E1",
                              },
                            ]}
                          />
                        );
                      })}
                    </View>

                    <Text
                      numberOfLines={2}
                      style={[
                        styles.nodeTitle,
                        { color: isLocked ? colors.textSecondary : colors.text },
                      ]}
                    >
                      {lesson.title}
                    </Text>

                    {/* Duolingo Floating Start/XP Popover Tab */}
                    {isPopoverOpen && (
                      <View
                        style={[
                          styles.popoverCard,
                          {
                            backgroundColor: isLocked
                              ? colors.card
                              : unitPalette.bg,
                            borderColor: isLocked
                              ? colors.border
                              : unitPalette.lip,
                            transform: [{ translateX: -offset * 0.65 }],
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.popoverTitle,
                            { color: isLocked ? colors.text : "#FFFFFF" },
                          ]}
                        >
                          {lesson.title}
                        </Text>
                        <Text
                          style={[
                            styles.popoverMeta,
                            {
                              color: isLocked
                                ? colors.textSecondary
                                : "rgba(255,255,255,0.88)",
                            },
                          ]}
                        >
                          Lesson {lessonIdxInUnit + 1} of {unit.lessons.length} •{" "}
                          {miniPartsCount} mini-steps
                        </Text>

                        {isLocked ? (
                          <View
                            style={[
                              styles.popoverBtn,
                              { backgroundColor: colors.background },
                            ]}
                          >
                            <Text
                              style={[
                                styles.popoverBtnText,
                                { color: colors.textSecondary },
                              ]}
                            >
                              LOCKED
                            </Text>
                          </View>
                        ) : (
                          <View style={{ gap: 8 }}>
                            <TouchableOpacity
                              testID={`popover-start-${lesson.lessonId}`}
                              onPress={() => {
                                setSelectedNodeId(null);
                                onSelectLesson(lesson);
                              }}
                              style={styles.popoverBtn}
                            >
                              <Text
                                style={[
                                  styles.popoverBtnText,
                                  { color: unitPalette.bg },
                                ]}
                              >
                                {xpLabel}
                              </Text>
                            </TouchableOpacity>

                            {completed && (
                              <TouchableOpacity
                                onPress={() => {
                                  setSelectedNodeId(null);
                                  onSelectLesson(lesson);
                                }}
                                style={[
                                  styles.popoverBtn,
                                  {
                                    backgroundColor: "#FFC800",
                                    borderBottomColor: "#D9A400",
                                  },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.popoverBtnText,
                                    { color: "#FFFFFF" },
                                  ]}
                                >
                                  LEGENDARY ⚡ +80 XP
                                </Text>
                              </TouchableOpacity>
                            )}
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                );
              })}

              {/* Duolingo Unit Treasure Chest / Hands-On Adventure Milestone */}
              {onSelectAdventure && (
                <View style={styles.chestWrapper}>
                  <TouchableOpacity
                    onPress={() => onSelectAdventure(unit.service.toLowerCase())}
                    style={[
                      styles.chestNode,
                      {
                        backgroundColor: isDark ? "#232F3E" : "#FFFFFF",
                        borderColor: "#FF9900",
                      },
                    ]}
                  >
                    <Ionicons name="gift" size={26} color="#FF9900" />
                  </TouchableOpacity>
                  <Text style={[styles.chestLabel, { color: colors.textSecondary }]}>
                    {unit.service} Sandbox Adventure
                  </Text>
                </View>
              )}
            </View>
          </View>
        );
      })}

      {activeGuidebookUnit && (
        <UnitGuidebookModal
          visible={guidebookUnitIndex !== null}
          onClose={() => setGuidebookUnitIndex(null)}
          unitIndex={activeGuidebookUnit.unitIndex}
          service={activeGuidebookUnit.service}
          lessons={activeGuidebookUnit.lessons}
          docsUrl={activeGuidebookUnit.docsUrl}
          accentColor={
            UNIT_COLORS[(activeGuidebookUnit.unitIndex - 1) % UNIT_COLORS.length].bg
          }
          onStartLesson={onSelectLesson}
        />
      )}
    </View>
  );
};

export default LearningPathMap;

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
  },
  unitTabsRow: {
    gap: 8,
    paddingBottom: 14,
  },
  unitTabPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderBottomWidth: 3,
  },
  unitTabText: {
    fontSize: 12,
    fontWeight: "800",
  },
  unitSection: {
    marginBottom: 28,
  },
  unitBanner: {
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 4,
    marginBottom: 22,
    gap: 12,
  },
  unitLabel: {
    color: "rgba(255,255,255,0.88)",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.9,
  },
  unitTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
    marginTop: 2,
  },
  guidebookBtn: {
    flexDirection: "row",
    paddingHorizontal: 12,
    height: 38,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.22)",
    borderBottomWidth: 3,
    borderBottomColor: "rgba(0,0,0,0.28)",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  guidebookBtnText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  unitDividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 10,
  },
  unitDividerLine: {
    flex: 1,
    height: 2,
    opacity: 0.5,
  },
  unitDividerText: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
  },
  mascotContainer: {
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  nodesColumn: {
    alignItems: "center",
    gap: 20,
  },
  nodeWrapper: {
    alignItems: "center",
    width: 150,
  },
  startPill: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 4,
  },
  startPillText: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  circleContainer: {
    width: 78,
    height: 78,
    alignItems: "center",
    justifyContent: "center",
  },
  pulseRing: {
    position: "absolute",
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 3,
  },
  nodeCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 5,
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 5,
    elevation: 5,
  },
  nodeTitle: {
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 6,
  },
  miniDotsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    marginTop: 6,
  },
  miniDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  popoverCard: {
    width: 230,
    borderRadius: 16,
    borderWidth: 2,
    borderBottomWidth: 5,
    padding: 14,
    marginTop: 10,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 8,
  },
  popoverTitle: {
    fontSize: 15,
    fontWeight: "900",
    marginBottom: 3,
  },
  popoverMeta: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 12,
  },
  popoverBtn: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderBottomWidth: 3,
    borderBottomColor: "rgba(0,0,0,0.18)",
    paddingVertical: 10,
    alignItems: "center",
  },
  popoverBtnText: {
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  chestWrapper: {
    alignItems: "center",
    marginTop: 6,
  },
  chestNode: {
    width: 62,
    height: 62,
    borderRadius: 18,
    borderWidth: 2,
    borderBottomWidth: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  chestLabel: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 6,
  },
  jumpHereWrap: {
    alignItems: "center",
    marginBottom: 18,
  },
  jumpHerePill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1.5,
    marginBottom: 8,
  },
  jumpHereText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#FF9900",
    letterSpacing: 0.6,
  },
  jumpHereBtn: {
    width: 64,
    height: 60,
    borderRadius: 32,
    backgroundColor: "#FF9900",
    borderBottomWidth: 5,
    borderBottomColor: "#CC7A00",
    alignItems: "center",
    justifyContent: "center",
  },
});
