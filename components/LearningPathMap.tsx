import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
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
import UnitGuidebookModal from "./UnitGuidebookModal";

export interface UnitSummary {
  unitIndex: number;
  service: string;
  lessons: Lesson[];
  docsUrl?: string;
  bg: string;
  lip: string;
}

interface LearningPathMapProps {
  lessons: Lesson[];
  isLessonCompleted: (lessonId: string) => boolean;
  onSelectLesson: (lesson: Lesson) => void;
  onSelectAdventure?: (service: string) => void;
  showMascot?: boolean;
  onUnitLayouts?: (units: { unit: UnitSummary; y: number }[]) => void;
  onActiveNodeY?: (y: number) => void;
  externalGuidebookUnitIndex?: number | null;
  onCloseExternalGuidebook?: () => void;
}

const SNAKE_OFFSETS = [0, -44, -70, -44, 0, 44, 70, 44];
const UNIT_SIZE = 5;

const UNIT_COLORS = [
  { bg: "#1CB0F6", lip: "#1899D6" }, // Duolingo Sky Blue
  { bg: "#B82B78", lip: "#911D5D" }, // Duolingo Magenta Plum
  { bg: "#58CC02", lip: "#46A302" }, // Duolingo Green
  { bg: "#FF9600", lip: "#D97706" }, // Duolingo Orange
  { bg: "#C47835", lip: "#9E5D22" }, // Duolingo Bronze
];

const NODE_ICONS: (keyof typeof Ionicons.glyphMap)[] = [
  "star",
  "book",
  "headset",
  "barbell",
  "videocam",
];

const UNIT_CHARACTERS: {
  icon: keyof typeof Ionicons.glyphMap;
  propIcon: keyof typeof Ionicons.glyphMap;
  accent: string;
}[] = [
  { icon: "cloud", propIcon: "flame", accent: "#FF9600" },
  { icon: "person", propIcon: "water", accent: "#1CB0F6" },
  { icon: "cafe", propIcon: "hardware-chip", accent: "#58CC02" },
  { icon: "bicycle", propIcon: "flash", accent: "#CE82FF" },
  { icon: "shield-checkmark", propIcon: "sparkles", accent: "#FFC800" },
];

const PulsingRing: React.FC<{ color: string }> = ({ color }) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.75);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.18, { duration: 900 }),
        withTiming(1, { duration: 900 })
      ),
      -1,
      false
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.25, { duration: 900 }),
        withTiming(0.75, { duration: 900 })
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
      style={[styles.pulseRingWrap, animatedStyle]}
    >
      <View style={[styles.pulseRingOuter, { borderColor: `${color}45` }]} />
      <View style={[styles.pulseRingInner, { borderColor: "#CE82FF" }]} />
      <View style={[styles.pulseDot, styles.pulseDotTop, { backgroundColor: "#CE82FF" }]} />
      <View style={[styles.pulseDot, styles.pulseDotRight, { backgroundColor: `${color}99` }]} />
      <View style={[styles.pulseDot, styles.pulseDotLeft, { backgroundColor: "#CE82FF" }]} />
    </Animated.View>
  );
};

const LearningPathMap: React.FC<LearningPathMapProps> = ({
  lessons,
  isLessonCompleted,
  onSelectLesson,
  onSelectAdventure,
  onUnitLayouts,
  onActiveNodeY,
  externalGuidebookUnitIndex = null,
  onCloseExternalGuidebook,
}) => {
  const { theme, colors } = useTheme();
  const isDark = theme === "dark";
  const [guidebookUnitIndex, setGuidebookUnitIndex] = useState<number | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const unitYMapRef = React.useRef<Record<number, number>>({});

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

  const resolvedGuidebookUnitIndex =
    externalGuidebookUnitIndex !== null
      ? externalGuidebookUnitIndex
      : guidebookUnitIndex;

  const activeGuidebookUnit =
    resolvedGuidebookUnitIndex !== null
      ? units.find((u) => u.unitIndex === resolvedGuidebookUnitIndex)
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
      {units.map((unit) => {
        const unitPalette = UNIT_COLORS[(unit.unitIndex - 1) % UNIT_COLORS.length];
        const characterSpec =
          UNIT_CHARACTERS[(unit.unitIndex - 1) % UNIT_CHARACTERS.length];
        const completedInUnit = unit.lessons.filter((l) =>
          isLessonCompleted(l.lessonId)
        ).length;
        const unitHasActiveOrDone = unit.lessons.some(
          (l) => isLessonCompleted(l.lessonId) || l.lessonId === activeLessonId
        );
        const earnedStars = Math.min(
          3,
          Math.floor((completedInUnit / Math.max(1, unit.lessons.length)) * 3)
        );
        const characterOnRight = unit.unitIndex % 2 === 1;
        const showJumpHere =
          unit.unitIndex > 1 &&
          unit.lessons[0] &&
          !isLessonCompleted(unit.lessons[0].lessonId) &&
          unit.lessons[0].lessonId !== activeLessonId;

        return (
          <View
            key={`unit-${unit.unitIndex}`}
            style={styles.unitSection}
            onLayout={(e) => {
              if (!onUnitLayouts) return;
              unitYMapRef.current[unit.unitIndex] = e.nativeEvent.layout.y;
              const list = units.map((u) => {
                const pal = UNIT_COLORS[(u.unitIndex - 1) % UNIT_COLORS.length];
                return {
                  unit: { ...u, bg: pal.bg, lip: pal.lip },
                  y: unitYMapRef.current[u.unitIndex] ?? 0,
                };
              });
              onUnitLayouts(list);
            }}
          >
            {/* Duolingo Unit Header Banner with right-side Guidebook compartment */}
            <View
              style={[
                styles.unitBanner,
                {
                  backgroundColor: unitPalette.bg,
                  borderBottomColor: unitPalette.lip,
                },
              ]}
            >
              <View style={styles.unitBannerTextCol}>
                <Text style={styles.unitLabel}>
                  SECTION 1, UNIT {unit.unitIndex}
                </Text>
                <Text style={styles.unitTitle} numberOfLines={1}>
                  Master {unit.service}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setGuidebookUnitIndex(unit.unitIndex)}
                style={styles.guidebookCompartment}
                accessibilityLabel="Open Unit Guidebook"
              >
                <Ionicons name="reader-outline" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Duolingo Jump Here (>>) centered directly under locked unit banner */}
            {showJumpHere && (
              <View style={styles.jumpHereWrap}>
                <TouchableOpacity
                  onPress={() => onSelectLesson(unit.lessons[0])}
                  activeOpacity={0.85}
                  style={[
                    styles.jumpHereBtn,
                    {
                      backgroundColor: unitPalette.bg,
                      borderBottomColor: unitPalette.lip,
                    },
                  ]}
                  accessibilityLabel={`Jump to ${unit.service} Unit ${unit.unitIndex}`}
                >
                  <Ionicons name="play-forward" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            )}

            {/* Winding Path Column + Side Character Mascot */}
            <View style={styles.nodesColumn}>
              {/* Side Character Illustration on Ground Shadow with 3-Star Mastery */}
              <View
                pointerEvents="none"
                style={[
                  styles.sideCharacterBox,
                  characterOnRight ? styles.sideRight : styles.sideLeft,
                ]}
              >
                <View style={styles.characterFigureWrap}>
                  <View
                    style={[
                      styles.groundShadow,
                      {
                        backgroundColor: isDark
                          ? "rgba(255,255,255,0.08)"
                          : "rgba(15,23,42,0.09)",
                      },
                    ]}
                  />
                  <Ionicons
                    name={characterSpec.icon}
                    size={54}
                    color={
                      unitHasActiveOrDone
                        ? unitPalette.bg
                        : isDark
                        ? "#475569"
                        : "#CBD5E1"
                    }
                  />
                  <View
                    style={[
                      styles.characterPropBadge,
                      {
                        backgroundColor: unitHasActiveOrDone
                          ? characterSpec.accent
                          : isDark
                          ? "#334155"
                          : "#CBD5E1",
                        borderColor: colors.background,
                      },
                    ]}
                  >
                    <Ionicons
                      name={characterSpec.propIcon}
                      size={15}
                      color={unitHasActiveOrDone ? "#FFFFFF" : "#94A3B8"}
                    />
                  </View>
                </View>

                <View style={styles.starsRow}>
                  {[0, 1, 2].map((starIdx) => (
                    <Ionicons
                      key={starIdx}
                      name="star"
                      size={16}
                      color={
                        starIdx < earnedStars
                          ? "#FFC800"
                          : isDark
                          ? "#334155"
                          : "#E2E8F0"
                      }
                    />
                  ))}
                </View>
              </View>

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
                  ? "#2B3945"
                  : "#E5E5E5";
                const nodeLip = completed
                  ? "#D9A400"
                  : isCurrent
                  ? unitPalette.lip
                  : isDark
                  ? "#1D2832"
                  : "#CECECE";

                const iconName: keyof typeof Ionicons.glyphMap = completed
                  ? "checkmark"
                  : isCurrent
                  ? "star"
                  : isLocked
                  ? "lock-closed"
                  : NODE_ICONS[lessonIdxInUnit % NODE_ICONS.length];

                return (
                  <View
                    key={lesson.lessonId}
                    onLayout={(e) => {
                      if (isCurrent && onActiveNodeY) {
                        const unitY = unitYMapRef.current[unit.unitIndex] ?? 0;
                        onActiveNodeY(unitY + e.nativeEvent.layout.y);
                      }
                    }}
                    style={[
                      styles.nodeWrapper,
                      {
                        transform: [{ translateX: offset }],
                        zIndex: isPopoverOpen ? 30 : 1,
                      },
                    ]}
                  >
                    {isCurrent && !isPopoverOpen && (
                      <View style={styles.startPillWrap}>
                        <View style={styles.startPill}>
                          <Text style={[styles.startPillText, { color: unitPalette.bg }]}>
                            START
                          </Text>
                        </View>
                        <View style={styles.startPillPointer} />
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
                            borderTopColor:
                              completed || isCurrent
                                ? "rgba(255,255,255,0.28)"
                                : "transparent",
                          },
                        ]}
                      >
                        <Ionicons
                          name={iconName}
                          size={28}
                          color={
                            completed || isCurrent
                              ? "#FFFFFF"
                              : isDark
                              ? "#64748B"
                              : "#AFAFAF"
                          }
                        />
                      </TouchableOpacity>
                    </View>

                    {/* Duolingo Floating Start/XP Popover Tab */}
                    {isPopoverOpen && (
                      <View
                        style={[
                          styles.popoverCard,
                          {
                            backgroundColor: isLocked ? colors.card : unitPalette.bg,
                            borderColor: isLocked ? colors.border : unitPalette.lip,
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
                          {miniPartsCount} steps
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

              {/* Duolingo Unit Treasure Chest */}
              {onSelectAdventure && (
                <View style={styles.chestWrapper}>
                  <TouchableOpacity
                    onPress={() => onSelectAdventure(unit.service.toLowerCase())}
                    accessibilityLabel={`Open ${unit.service} Sandbox Treasure`}
                    style={[
                      styles.chestNode,
                      {
                        backgroundColor: isDark ? "#232F3E" : "#FFF8E7",
                        borderColor: "#E5A50A",
                      },
                    ]}
                  >
                    <Ionicons name="gift" size={26} color="#FF9600" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        );
      })}

      {activeGuidebookUnit && (
        <UnitGuidebookModal
          visible={resolvedGuidebookUnitIndex !== null}
          onClose={() => {
            setGuidebookUnitIndex(null);
            onCloseExternalGuidebook?.();
          }}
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
    paddingBottom: 48,
  },
  unitSection: {
    marginBottom: 24,
  },
  unitBanner: {
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "stretch",
    borderBottomWidth: 4,
    marginBottom: 18,
    overflow: "hidden",
  },
  unitBannerTextCol: {
    flex: 1,
    paddingHorizontal: 18,
    paddingVertical: 14,
    justifyContent: "center",
  },
  unitLabel: {
    color: "rgba(255,255,255,0.86)",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  unitTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "900",
    marginTop: 2,
  },
  guidebookCompartment: {
    width: 60,
    alignItems: "center",
    justifyContent: "center",
    borderLeftWidth: 1.5,
    borderLeftColor: "rgba(0,0,0,0.14)",
  },
  jumpHereWrap: {
    alignItems: "center",
    marginBottom: 14,
  },
  jumpHereBtn: {
    width: 72,
    height: 62,
    borderRadius: 36,
    borderBottomWidth: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  nodesColumn: {
    position: "relative",
    alignItems: "center",
    gap: 16,
    paddingVertical: 4,
  },
  sideCharacterBox: {
    position: "absolute",
    top: 76,
    alignItems: "center",
    zIndex: 0,
  },
  sideRight: {
    right: 12,
  },
  sideLeft: {
    left: 12,
  },
  characterFigureWrap: {
    width: 92,
    height: 76,
    alignItems: "center",
    justifyContent: "center",
  },
  groundShadow: {
    position: "absolute",
    bottom: 2,
    width: 82,
    height: 20,
    borderRadius: 41,
  },
  characterPropBadge: {
    position: "absolute",
    right: 6,
    bottom: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  starsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
  },
  nodeWrapper: {
    alignItems: "center",
    width: 110,
  },
  startPillWrap: {
    alignItems: "center",
    marginBottom: 4,
  },
  startPill: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOpacity: 0.14,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 4,
  },
  startPillPointer: {
    width: 10,
    height: 10,
    backgroundColor: "#FFFFFF",
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: "#E5E7EB",
    transform: [{ rotate: "45deg" }],
    marginTop: -6,
  },
  startPillText: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  circleContainer: {
    width: 92,
    height: 84,
    alignItems: "center",
    justifyContent: "center",
  },
  pulseRingWrap: {
    position: "absolute",
    width: 92,
    height: 84,
    alignItems: "center",
    justifyContent: "center",
  },
  pulseRingOuter: {
    position: "absolute",
    width: 92,
    height: 82,
    borderRadius: 46,
    borderWidth: 6,
  },
  pulseRingInner: {
    position: "absolute",
    width: 84,
    height: 74,
    borderRadius: 42,
    borderWidth: 3,
    borderStyle: "dashed",
  },
  pulseDot: {
    position: "absolute",
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  pulseDotTop: {
    top: 1,
    right: 20,
  },
  pulseDotRight: {
    right: 2,
    bottom: 20,
  },
  pulseDotLeft: {
    left: 4,
    top: 22,
  },
  nodeCircle: {
    width: 72,
    height: 64,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 7,
    borderTopWidth: 2,
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 4,
    elevation: 4,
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
    marginTop: 4,
  },
  chestNode: {
    width: 64,
    height: 56,
    borderRadius: 16,
    borderWidth: 2,
    borderBottomWidth: 5,
    alignItems: "center",
    justifyContent: "center",
  },
});
