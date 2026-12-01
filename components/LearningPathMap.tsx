import React, { useEffect } from "react";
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

interface LearningPathMapProps {
  lessons: Lesson[];
  isLessonCompleted: (lessonId: string) => boolean;
  onSelectLesson: (lesson: Lesson) => void;
}

const SNAKE_OFFSETS = [0, -44, -68, -44, 0, 44, 68, 44];
const UNIT_SIZE = 5;

const UNIT_COLORS = [
  { bg: "#58CC02", lip: "#46A302" },
  { bg: "#1CB0F6", lip: "#1899D6" },
  { bg: "#CE82FF", lip: "#A560E8" },
  { bg: "#FF9900", lip: "#CC7A00" },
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
}) => {
  const { colors } = useTheme();

  // Group lessons into units of UNIT_SIZE
  const units: { unitIndex: number; service: string; lessons: Lesson[] }[] = [];
  for (let i = 0; i < lessons.length; i += UNIT_SIZE) {
    const slice = lessons.slice(i, i + UNIT_SIZE);
    units.push({
      unitIndex: units.length + 1,
      service: slice[0]?.service?.toUpperCase() || "AWS",
      lessons: slice,
    });
  }

  // First uncompleted lesson is the active ("START") node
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

        return (
          <View key={`unit-${unit.unitIndex}`} style={styles.unitSection}>
            {/* Unit Banner */}
            <View
              style={[
                styles.unitBanner,
                {
                  backgroundColor: unitPalette.bg,
                  borderBottomColor: unitPalette.lip,
                },
              ]}
            >
              <View>
                <Text style={styles.unitLabel}>UNIT {unit.unitIndex}</Text>
                <Text style={styles.unitTitle}>
                  {unit.service} Mastery • {unit.lessons.length} Lessons
                </Text>
              </View>
              <Ionicons name="compass-outline" size={26} color="#FFFFFF" />
            </View>

            {/* Winding Nodes */}
            <View style={styles.nodesColumn}>
              {unit.lessons.map((lesson) => {
                const idx = globalNodeIndex++;
                const offset = SNAKE_OFFSETS[idx % SNAKE_OFFSETS.length];
                const completed = isLessonCompleted(lesson.lessonId);
                const isCurrent = lesson.lessonId === activeLessonId && !completed;
                const isLocked =
                  !completed &&
                  !isCurrent &&
                  firstUncompletedIndex >= 0 &&
                  idx > firstUncompletedIndex;

                const nodeBg = completed
                  ? "#FFC800"
                  : isCurrent
                  ? unitPalette.bg
                  : colors.card;
                const nodeLip = completed
                  ? "#D9A400"
                  : isCurrent
                  ? unitPalette.lip
                  : colors.border;

                return (
                  <View
                    key={lesson.lessonId}
                    style={[
                      styles.nodeWrapper,
                      { transform: [{ translateX: offset }] },
                    ]}
                  >
                    {isCurrent && (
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
                          onSelectLesson(lesson);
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
                            completed || isCurrent ? "#FFFFFF" : colors.textSecondary
                          }
                        />
                      </TouchableOpacity>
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
                    <Text style={[styles.nodeMeta, { color: colors.textSecondary }]}>
                      {lesson.xpReward} XP • {lesson.difficulty}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
};

export default LearningPathMap;

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
  },
  unitSection: {
    marginBottom: 24,
  },
  unitBanner: {
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 4,
    marginBottom: 24,
  },
  unitLabel: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
  },
  unitTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
    marginTop: 2,
  },
  nodesColumn: {
    alignItems: "center",
    gap: 22,
  },
  nodeWrapper: {
    alignItems: "center",
    width: 150,
  },
  startPill: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOpacity: 0.2,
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
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 5,
    elevation: 5,
  },
  nodeTitle: {
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 8,
  },
  nodeMeta: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
    textTransform: "capitalize",
  },
});
