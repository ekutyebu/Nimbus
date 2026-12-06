import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useUser } from "../contexts/UserContext";
import { useLesson } from "../contexts/LessonContext";
import { getDueReviewLessons } from "../utils/birdbrain";
import { useTheme } from "../contexts/ThemeContext";
import { getLessonsByRole, getLessonsByService, searchLessons, lessons as allLessons } from "../data/lessons/index";
import { JOB_ROLES, CATEGORY_TAGS, CategoryTag, getJobRoleById } from "../data/jobRoles";
import SearchBar from "../components/SearchBar";
import TagFilterChips from "../components/TagFilterChips";
import LearningPathMap from "../components/LearningPathMap";
import TopResourceBar from "../components/TopResourceBar";

const LessonsListScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user, loading } = useUser();
  const { progress, isLessonCompleted, mistakes, reviewSchedule } = useLesson();
  const { theme, colors } = useTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 720;

  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<CategoryTag | null>(null);
  const [viewMode, setViewMode] = useState<"path" | "list">("list");
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => setSearchQuery(searchInput), 300);
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [searchInput]);

  const lessons = useMemo(() => {
    if (!user) return [];
    if (user.mode === "role" && user.selectedRole) {
      const list = getLessonsByRole(user.selectedRole);
      return list.length > 0 ? list : allLessons;
    }
    if (user.mode === "service" && user.selectedService) {
      const list = getLessonsByService(user.selectedService);
      return list.length > 0 ? list : allLessons;
    }
    return allLessons;
  }, [user]);

  const filteredLessons = useMemo(() => {
    let result = lessons;
    if (searchQuery) result = searchLessons(result, searchQuery);
    if (selectedTag) {
      const categoryRoleIds = JOB_ROLES.filter((r) => r.category === selectedTag).map((r) => r.id);
      result = result.filter((lesson) => lesson.roles.some((r) => categoryRoleIds.includes(r)));
    }
    return result;
  }, [lessons, searchQuery, selectedTag]);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: colors.text }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: colors.text }}>No user data</Text>
      </SafeAreaView>
    );
  }

  const roleObj = user.selectedRole ? getJobRoleById(user.selectedRole) : undefined;
  const activePathLabel =
    user.mode === "role" && user.selectedRole
      ? roleObj?.displayName || user.selectedRole.replace(/_/g, " ")
      : user.mode === "service" && user.selectedService
      ? `AWS ${user.selectedService.toUpperCase()}`
      : "Choose AWS Path";

  const hasFiltersActive = searchQuery !== "" || selectedTag !== null;

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "#58CC02";
      case "medium":
        return "#FF9900";
      case "hard":
        return "#FF4B4B";
      default:
        return colors.textSecondary;
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={theme === "dark" ? "light-content" : "dark-content"} />

      {/* Sticky Duolingo Top Resource Bar */}
      <View style={[styles.topBar, { borderBottomColor: colors.border, backgroundColor: colors.background }]}>
        <View style={styles.topBarInner}>
          <TopResourceBar
            pathEmoji={roleObj?.icon || "☁️"}
            pathLabel={activePathLabel}
            streakDays={user.streakDays}
            xp={user.xp}
            gems={user.gems ?? 500}
            hearts={user.hearts ?? 5}
            onPressPath={() => navigation.navigate("ChangeLearningPath")}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.pageContainer}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Practice Hub</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Review mistakes, take AWS mock exams, or drill specific services.
          </Text>

          {/* Featured Duolingo Birdbrain Smart Review Hero Card */}
          {(() => {
            const due = getDueReviewLessons(lessons, progress, reviewSchedule);
            const target = due[0] || lessons[0];
            return (
              <TouchableOpacity
                onPress={() =>
                  target &&
                  navigation.navigate("LessonPlayer", {
                    lessonId: target.lessonId,
                    practiceMode: true,
                  })
                }
                style={[
                  styles.heroReviewCard,
                  { backgroundColor: colors.card, borderColor: "#FF9900" },
                ]}
              >
                <View style={[styles.heroIconCircle, { backgroundColor: "rgba(255, 153, 0, 0.16)" }]}>
                  <Ionicons name="sparkles" size={26} color="#FF9900" />
                </View>
                <View style={styles.heroTextWrap}>
                  <Text style={[styles.heroTitle, { color: colors.text }]}>
                    Smart Review {due.length > 0 ? `(${due.length} due)` : ""}
                  </Text>
                  <Text style={[styles.heroSub, { color: colors.textSecondary }]}>
                    {due.length > 0
                      ? "AWS Birdbrain spaced-repetition queue ready"
                      : "Practice your weakest AWS concepts anytime"}
                  </Text>
                </View>
                <View style={styles.heroCtaPill}>
                  <Text style={styles.heroCtaText}>START</Text>
                </View>
              </TouchableOpacity>
            );
          })()}

          {/* Symmetric 2x3 (or 3x2 on wide) Practice Modes Grid */}
          <View style={[styles.hubGrid, isWide && styles.hubGridWide]}>
            <TouchableOpacity
              onPress={() => {
                if (mistakes.length > 0) {
                  navigation.navigate("LessonPlayer", {
                    lessonId: mistakes[0].lessonId,
                    stepIndex: mistakes[0].stepIndex,
                    practiceMode: true,
                  });
                } else {
                  navigation.navigate("LessonPlayer", {
                    lessonId: lessons[0]?.lessonId || "s3_lesson_1",
                  });
                }
              }}
              style={[
                styles.hubCard,
                isWide && styles.hubCardWide,
                { backgroundColor: colors.card, borderColor: "#FF4B4B" },
              ]}
            >
              <View style={[styles.hubIconCircle, { backgroundColor: "rgba(255, 75, 75, 0.14)" }]}>
                <Ionicons name="refresh-circle" size={24} color="#FF4B4B" />
              </View>
              <View style={styles.hubCardText}>
                <Text style={[styles.hubCardTitle, { color: colors.text }]} numberOfLines={1}>
                  Mistakes ({mistakes.length})
                </Text>
                <Text style={[styles.hubCardSub, { color: colors.textSecondary }]} numberOfLines={1}>
                  {mistakes.length > 0 ? "Fix for +1 Heart" : "All caught up!"}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate("StoryAudio", { mode: "story" })}
              style={[
                styles.hubCard,
                isWide && styles.hubCardWide,
                { backgroundColor: colors.card, borderColor: "#58CC02" },
              ]}
            >
              <View style={[styles.hubIconCircle, { backgroundColor: "rgba(88, 204, 2, 0.14)" }]}>
                <Ionicons name="chatbubbles" size={22} color="#58CC02" />
              </View>
              <View style={styles.hubCardText}>
                <Text style={[styles.hubCardTitle, { color: colors.text }]} numberOfLines={1}>
                  AWS Stories
                </Text>
                <Text style={[styles.hubCardSub, { color: colors.textSecondary }]} numberOfLines={1}>
                  Interactive dialogues
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate("StoryAudio", { mode: "audio" })}
              style={[
                styles.hubCard,
                isWide && styles.hubCardWide,
                { backgroundColor: colors.card, borderColor: "#1CB0F6" },
              ]}
            >
              <View style={[styles.hubIconCircle, { backgroundColor: "rgba(28, 176, 246, 0.14)" }]}>
                <Ionicons name="radio" size={22} color="#1CB0F6" />
              </View>
              <View style={styles.hubCardText}>
                <Text style={[styles.hubCardTitle, { color: colors.text }]} numberOfLines={1}>
                  Cloud Radio
                </Text>
                <Text style={[styles.hubCardSub, { color: colors.textSecondary }]} numberOfLines={1}>
                  TTS audio briefings
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate("StoryAudio", { mode: "roleplay" })}
              style={[
                styles.hubCard,
                isWide && styles.hubCardWide,
                { backgroundColor: colors.card, borderColor: "#CE82FF" },
              ]}
            >
              <View style={[styles.hubIconCircle, { backgroundColor: "rgba(206, 130, 255, 0.14)" }]}>
                <Ionicons name="alert-circle" size={22} color="#CE82FF" />
              </View>
              <View style={styles.hubCardText}>
                <Text style={[styles.hubCardTitle, { color: colors.text }]} numberOfLines={1}>
                  SEV-1 Pager
                </Text>
                <Text style={[styles.hubCardSub, { color: colors.textSecondary }]} numberOfLines={1}>
                  Incident roleplay
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                navigation.navigate("CertificationExam", {
                  roleId: user.selectedRole,
                  title: `${activePathLabel} Exam`,
                })
              }
              style={[
                styles.hubCard,
                isWide && styles.hubCardWide,
                { backgroundColor: colors.card, borderColor: "#FF9900" },
              ]}
            >
              <View style={[styles.hubIconCircle, { backgroundColor: "rgba(255, 153, 0, 0.14)" }]}>
                <Ionicons name="ribbon" size={22} color="#FF9900" />
              </View>
              <View style={styles.hubCardText}>
                <Text style={[styles.hubCardTitle, { color: colors.text }]} numberOfLines={1}>
                  Mock Exam
                </Text>
                <Text style={[styles.hubCardSub, { color: colors.textSecondary }]} numberOfLines={1}>
                  Timed 10-Q AWS test
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                navigation.navigate("Adventure", { adventureId: "s3_adventure_1" })
              }
              style={[
                styles.hubCard,
                isWide && styles.hubCardWide,
                { backgroundColor: colors.card, borderColor: "#0073BB" },
              ]}
            >
              <View style={[styles.hubIconCircle, { backgroundColor: "rgba(0, 115, 187, 0.14)" }]}>
                <Ionicons name="cube" size={22} color="#0073BB" />
              </View>
              <View style={styles.hubCardText}>
                <Text style={[styles.hubCardTitle, { color: colors.text }]} numberOfLines={1}>
                  Sandbox Lab
                </Text>
                <Text style={[styles.hubCardSub, { color: colors.textSecondary }]} numberOfLines={1}>
                  Verify in LocalStack
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Catalog Header + Path/List Toggle */}
          <View style={styles.catalogHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              AWS Lesson Catalog ({filteredLessons.length})
            </Text>
            <View style={[styles.toggleGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TouchableOpacity
                onPress={() => setViewMode("list")}
                style={[styles.toggleBtn, viewMode === "list" && { backgroundColor: colors.accent }]}
              >
                <Ionicons
                  name="list"
                  size={16}
                  color={viewMode === "list" ? "#232F3E" : colors.textSecondary}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setViewMode("path")}
                style={[styles.toggleBtn, viewMode === "path" && { backgroundColor: colors.accent }]}
              >
                <Ionicons
                  name="git-branch"
                  size={16}
                  color={viewMode === "path" ? "#232F3E" : colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </View>

          <SearchBar value={searchInput} onChangeText={setSearchInput} placeholder="Search AWS lessons..." />

          <View style={styles.tagFilterContainer}>
            <TagFilterChips tags={CATEGORY_TAGS} selectedTag={selectedTag} onSelectTag={setSelectedTag} />
          </View>

          {filteredLessons.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="book-outline" size={64} color={colors.border} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {hasFiltersActive ? "No lessons found" : "No lessons available yet"}
              </Text>
            </View>
          ) : viewMode === "path" && !hasFiltersActive ? (
            <LearningPathMap
              lessons={filteredLessons}
              isLessonCompleted={isLessonCompleted}
              onSelectLesson={(lesson) =>
                navigation.navigate("LessonPlayer", { lessonId: lesson.lessonId })
              }
            />
          ) : (
            filteredLessons.map((lesson) => {
              const completed = isLessonCompleted(lesson.lessonId);
              return (
                <TouchableOpacity
                  key={lesson.lessonId}
                  style={[styles.lessonCard, { backgroundColor: colors.card }, completed && styles.lessonCardCompleted]}
                  onPress={() => navigation.navigate("LessonPlayer", { lessonId: lesson.lessonId })}
                >
                  <View style={styles.lessonHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.lessonTitle, { color: colors.text }]}>{lesson.title}</Text>
                      <Text style={[styles.lessonService, { color: colors.textSecondary }]}>
                        {lesson.service.toUpperCase()}
                      </Text>
                    </View>
                    {completed && <Ionicons name="checkmark-circle" size={28} color="#58CC02" />}
                  </View>
                  <View style={styles.lessonMeta}>
                    <View style={styles.metaItem}>
                      <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                        {Math.floor(lesson.durationSeconds / 60)} min
                      </Text>
                    </View>
                    <View style={styles.metaItem}>
                      <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(lesson.difficulty) + "33" }]}>
                        <Text style={[styles.difficultyText, { color: getDifficultyColor(lesson.difficulty) }]}>
                          {lesson.difficulty.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.metaItem}>
                      <Ionicons name="star-outline" size={16} color="#FF9900" />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>{lesson.xpReward} XP</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default LessonsListScreen;

const styles = StyleSheet.create({
  topBar: { borderBottomWidth: 1, paddingHorizontal: 14, paddingVertical: 10, alignItems: "center" },
  topBarInner: { width: "100%", maxWidth: 820 },
  scrollContent: { padding: 16, alignItems: "center" },
  pageContainer: { width: "100%", maxWidth: 820 },
  headerTitle: { fontSize: 26, fontWeight: "800", marginBottom: 4 },
  headerSubtitle: { fontSize: 13, marginBottom: 16 },
  heroReviewCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    padding: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    marginBottom: 14,
    gap: 12,
  },
  heroIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
  heroTextWrap: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 2,
  },
  heroSub: {
    fontSize: 12,
    fontWeight: "500",
  },
  heroCtaPill: {
    backgroundColor: "#FF9900",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  heroCtaText: {
    color: "#111A24",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  hubGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
    columnGap: 10,
    marginBottom: 22,
  },
  hubGridWide: {
    rowGap: 12,
    columnGap: 12,
  },
  hubCard: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1.5,
    borderBottomWidth: 4,
    gap: 10,
  },
  hubCardWide: {
    width: "31.8%",
  },
  hubIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  hubCardText: {
    flex: 1,
  },
  hubCardTitle: { fontSize: 13.5, fontWeight: "800" },
  hubCardSub: { fontSize: 11, marginTop: 1 },
  catalogHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: "800" },
  toggleGroup: {
    flexDirection: "row",
    borderRadius: 10,
    borderWidth: 1,
    padding: 3,
    gap: 4,
  },
  toggleBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 7 },
  tagFilterContainer: { marginTop: 12, marginBottom: 16 },
  emptyState: { alignItems: "center", justifyContent: "center", paddingVertical: 60 },
  emptyText: { fontSize: 16, marginTop: 16 },
  lessonCard: { borderRadius: 14, padding: 16, marginBottom: 14, borderWidth: 2, borderColor: "transparent" },
  lessonCardCompleted: { borderColor: "#58CC02", opacity: 0.8 },
  lessonHeader: { flexDirection: "row", alignItems: "flex-start", marginBottom: 12 },
  lessonTitle: { fontSize: 17, fontWeight: "700", marginBottom: 4 },
  lessonService: { fontSize: 12, fontWeight: "600" },
  lessonMeta: { flexDirection: "row", alignItems: "center", gap: 16 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: 13 },
  difficultyBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  difficultyText: { fontSize: 11, fontWeight: "700" },
});
