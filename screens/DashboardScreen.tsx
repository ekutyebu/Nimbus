import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  Modal,
  FlatList,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import FontAwesome5 from "react-native-vector-icons/FontAwesome5";
import AdventureCard from "../components/AdventureCard";
import DailyQuestsCard from "../components/DailyQuestsCard";
import HeartsDisplay from "../components/HeartsDisplay";
import DuolingoButton from "../components/DuolingoButton";
import NimbusMascot from "../components/NimbusMascot";
import LearningPathMap from "../components/LearningPathMap";
import { useUser } from "../contexts/UserContext";
import type { Badge } from "../contexts/UserContext";
import { useLesson } from "../contexts/LessonContext";
import { useTheme } from "../contexts/ThemeContext";
import { getLessonsByRole, getLessonsByService, lessons as allLessons } from "../data/lessons";
import { getJobRoleById } from "../data/jobRoles";
import { getLeagueForXP } from "../utils/leagueUtils";
import { useFocusEffect } from "@react-navigation/native";

export const generateBadgeNotificationMessage = (level: number): string =>
  `You earned a badge for completing Level ${level}`;

const getRelativeTime = (isoDate: string): string => {
  const now = Date.now();
  const then = new Date(isoDate).getTime();
  if (isNaN(then)) return "Recently";
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} minute${diffMins === 1 ? "" : "s"} ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
};

const DashboardScreen = ({ navigation }: any) => {
  const { user, loading } = useUser();
  const { progress: lessonProgress, mistakes, isLessonCompleted } = useLesson();
  const { theme, colors } = useTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 700;

  const [notificationModalVisible, setNotificationModalVisible] = useState(false);
  const [readBadgeIds, setReadBadgeIds] = useState<Set<string>>(new Set());
  const [, setRefreshKey] = useState(0);

  useFocusEffect(
    React.useCallback(() => {
      setRefreshKey((prev) => prev + 1);
    }, [])
  );

  const badgeNotifications = useMemo(() => {
    if (!user?.badges) return [];
    return user.badges.map((badge: Badge) => ({
      id: `badge_level_${badge.level}`,
      title: "New Badge Earned!",
      message: generateBadgeNotificationMessage(badge.level),
      time: getRelativeTime(badge.receivedAt),
      read: readBadgeIds.has(`badge_level_${badge.level}`),
      badgeLevel: badge.level,
    }));
  }, [user?.badges, readBadgeIds]);

  const hardcodedNotifications = [
    {
      id: "1",
      title: "Daily Streak Reminder",
      message: "Keep your AWS streak alive! Complete a quick lesson today.",
      time: "Today",
      read: false,
    },
    {
      id: "2",
      title: "Sandbox Adventure",
      message: "Try verifying a real S3 bucket in LocalStack!",
      time: "1 day ago",
      read: true,
    },
  ];

  const notifications = [...badgeNotifications, ...hardcodedNotifications];
  const unreadCount = notifications.filter((n) => !n.read).length;

  const pathLessons = useMemo(() => {
    if (!user) return allLessons.slice(0, 4);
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

  const nextLesson = useMemo(() => {
    return (
      pathLessons.find((l) => !isLessonCompleted(l.lessonId)) ||
      pathLessons[0] ||
      allLessons[0]
    );
  }, [pathLessons, isLessonCompleted]);

  const previewLessons = useMemo(() => {
    const idx = pathLessons.findIndex((l) => l.lessonId === nextLesson?.lessonId);
    const start = Math.max(0, idx - 1);
    return pathLessons.slice(start, start + 4);
  }, [pathLessons, nextLesson]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: colors.background }]}>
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

  const leagueStatus = getLeagueForXP(user.xp);
  const completedInPath = pathLessons.filter((l) => isLessonCompleted(l.lessonId)).length;
  const pathPct = pathLessons.length > 0 ? Math.round((completedInPath / pathLessons.length) * 100) : 0;

  const mascotLine =
    user.streakDays > 0
      ? `${user.streakDays}-day AWS streak! Ready for "${nextLesson.title}"?`
      : `Welcome, ${user.name}! Let's master ${nextLesson.service.toUpperCase()} together.`;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={theme === "dark" ? "light-content" : "dark-content"} />

      {/* Duolingo Sticky Top Resource Bar */}
      <View style={[styles.topBar, { borderBottomColor: colors.border, backgroundColor: colors.background }]}>
        <View style={styles.topBarInner}>
          <TouchableOpacity
            onPress={() => navigation.navigate("ChangeLearningPath")}
            style={[styles.pathPill, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Text style={styles.pathEmoji}>{roleObj?.icon || "☁️"}</Text>
            <Text style={[styles.pathLabel, { color: colors.text }]} numberOfLines={1}>
              {activePathLabel}
            </Text>
            <Ionicons name="chevron-down" size={14} color={colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.resourceRow}>
            <View style={styles.resourceItem}>
              <FontAwesome5 name="fire" size={16} color="#FF9600" />
              <Text style={[styles.resourceVal, { color: "#FF9600" }]}>{user.streakDays}</Text>
            </View>
            <View style={styles.resourceItem}>
              <Ionicons name="flash" size={18} color="#FFC800" />
              <Text style={[styles.resourceVal, { color: "#FFC800" }]}>{user.xp}</Text>
            </View>
            <HeartsDisplay hearts={user.hearts ?? 5} />
            <TouchableOpacity onPress={() => setNotificationModalVisible(true)} style={styles.bellBtn}>
              <Ionicons name="notifications-outline" size={22} color={colors.text} />
              {unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.pageContainer}>
          {/* Duolingo x AWS Hero Card */}
          <View
            style={[
              styles.heroCard,
              {
                backgroundColor: colors.card,
                borderColor: theme === "dark" ? "#26354D" : "#D4DADA",
                borderTopColor: colors.accent,
              },
            ]}
          >
            <View style={styles.heroTopRow}>
              <View style={styles.awsChip}>
                <Text style={styles.awsChipText}>
                  {nextLesson.service.toUpperCase()} • LEVEL {user.level}
                </Text>
              </View>
              <Text style={[styles.leagueChip, { color: colors.textSecondary }]}>
                {leagueStatus.tier.emoji} {leagueStatus.tier.name}
              </Text>
            </View>

            <NimbusMascot message={mascotLine} accentColor={colors.accent} />

            <View style={[styles.nextLessonBox, { backgroundColor: colors.background }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.nextUpLabel, { color: colors.accent }]}>
                  UP NEXT • +{nextLesson.xpReward} XP
                </Text>
                <Text style={[styles.nextLessonTitle, { color: colors.text }]}>
                  {nextLesson.title}
                </Text>
                <View
                  style={[
                    styles.pathBarTrack,
                    { backgroundColor: theme === "dark" ? "#1B263B" : "#D4DADA" },
                  ]}
                >
                  <View style={[styles.pathBarFill, { width: `${pathPct}%`, backgroundColor: colors.accent }]} />
                </View>
                <Text style={[styles.pathBarSub, { color: colors.textSecondary }]}>
                  {completedInPath}/{pathLessons.length} lessons completed ({pathPct}%)
                </Text>
              </View>
            </View>

            <DuolingoButton
              title={isLessonCompleted(nextLesson.lessonId) ? "Practice Again" : "Start Lesson"}
              variant="accent"
              onPress={() =>
                navigation.navigate("LessonPlayer", { lessonId: nextLesson.lessonId })
              }
            />
          </View>

          {/* Spaced Repetition: Practice Mistakes */}
          {mistakes.length > 0 && (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("LessonPlayer", {
                  lessonId: mistakes[0].lessonId,
                  stepIndex: mistakes[0].stepIndex,
                  practiceMode: true,
                })
              }
              style={styles.mistakesBanner}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.mistakesTitle}>
                  Practice Mistakes ({mistakes.length})
                </Text>
                <Text style={[styles.mistakesSub, { color: colors.textSecondary }]}>
                  Review missed AWS questions to earn +1 Heart
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#FF4B4B" />
            </TouchableOpacity>
          )}

          {/* Responsive 2-Column Row on Web, Stacked on Mobile */}
          <View style={isWide ? styles.twoColRow : undefined}>
            <View style={isWide ? styles.colHalf : undefined}>
              <DailyQuestsCard
                dailyXP={user.dailyXP ?? 0}
                lessonsCompletedToday={
                  Object.values(lessonProgress).filter((p) => p.completed).length
                }
                streakDays={user.streakDays}
              />
            </View>

            <View style={[isWide ? styles.colHalf : undefined, { justifyContent: "center" }]}>
              <View style={styles.adventureWrapper}>
                <AdventureCard
                  onStartAdventure={() =>
                    navigation.navigate("Adventure", { adventureId: "s3_adventure_1" })
                  }
                />
              </View>

              {user.mode === "role" && user.selectedRole && (
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate("CertificationExam", {
                      roleId: user.selectedRole,
                      title: `${activePathLabel} Exam`,
                    })
                  }
                  style={[styles.examCard, { backgroundColor: colors.card, borderColor: colors.accent }]}
                >
                  <Ionicons name="ribbon" size={26} color="#FF9900" />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.examTitle, { color: colors.text }]}>
                      AWS Certification Mock Exam
                    </Text>
                    <Text style={[styles.examSub, { color: colors.textSecondary }]}>
                      Timed 10-question practice with domain breakdown
                    </Text>
                  </View>
                  <Ionicons name="arrow-forward-circle" size={24} color="#FF9900" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Inline Duolingo Winding Path Preview */}
          <View style={styles.pathPreviewHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Your AWS Learning Path
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Courses")}>
              <Text style={{ color: colors.accent, fontWeight: "800", fontSize: 13 }}>
                Full Path →
              </Text>
            </TouchableOpacity>
          </View>

          <LearningPathMap
            lessons={previewLessons}
            isLessonCompleted={isLessonCompleted}
            onSelectLesson={(lesson) =>
              navigation.navigate("LessonPlayer", { lessonId: lesson.lessonId })
            }
          />
        </View>
      </ScrollView>

      {/* Notification Modal */}
      <Modal
        visible={notificationModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setNotificationModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Notifications</Text>
              <TouchableOpacity onPress={() => setNotificationModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={notifications}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const isBadge = "badgeLevel" in item;
                return (
                  <TouchableOpacity
                    disabled={!isBadge}
                    onPress={() => {
                      if (isBadge) {
                        setReadBadgeIds((prev) => new Set(prev).add(item.id));
                        setNotificationModalVisible(false);
                        navigation.navigate("BadgeDetails", {
                          badgeLevel: (item as any).badgeLevel,
                        });
                      }
                    }}
                    style={[
                      styles.notificationItem,
                      { backgroundColor: colors.background },
                      !item.read && { borderLeftWidth: 3, borderLeftColor: colors.accent },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.notificationTitle, { color: colors.text }]}>
                        {item.title}
                      </Text>
                      <Text style={[styles.notificationMessage, { color: colors.textSecondary }]}>
                        {item.message}
                      </Text>
                      <Text style={[styles.notificationTime, { color: colors.textSecondary }]}>
                        {item.time}
                      </Text>
                    </View>
                    {!item.read && <View style={[styles.unreadDot, { backgroundColor: colors.accent }]} />}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <Text style={[styles.emptyNotifications, { color: colors.textSecondary }]}>
                  No notifications yet
                </Text>
              }
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default DashboardScreen;

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  topBar: {
    borderBottomWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: "center",
  },
  topBarInner: {
    width: "100%",
    maxWidth: 760,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  pathPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    maxWidth: 165,
  },
  pathEmoji: { fontSize: 15 },
  pathLabel: { fontSize: 12, fontWeight: "800", flexShrink: 1 },
  resourceRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  resourceItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  resourceVal: { fontSize: 14, fontWeight: "800" },
  bellBtn: { position: "relative", padding: 2 },
  unreadBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "#FF4B4B",
    borderRadius: 9,
    width: 17,
    height: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadBadgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  scrollContent: { padding: 16, alignItems: "center" },
  pageContainer: { width: "100%", maxWidth: 760 },
  heroCard: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1.5,
    borderTopWidth: 4,
    borderBottomWidth: 5,
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  awsChip: {
    backgroundColor: "rgba(255, 153, 0, 0.16)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  awsChipText: { color: "#FF9900", fontSize: 11, fontWeight: "900", letterSpacing: 0.6 },
  leagueChip: { fontSize: 12, fontWeight: "700" },
  nextLessonBox: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
  },
  nextUpLabel: { fontSize: 11, fontWeight: "900", letterSpacing: 0.6 },
  nextLessonTitle: { fontSize: 18, fontWeight: "800", marginTop: 4, marginBottom: 10 },
  pathBarTrack: { height: 8, borderRadius: 6, overflow: "hidden" },
  pathBarFill: { height: 8, borderRadius: 6 },
  pathBarSub: { fontSize: 11, fontWeight: "600", marginTop: 6 },
  mistakesBanner: {
    backgroundColor: "rgba(255, 75, 75, 0.14)",
    borderColor: "#FF4B4B",
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  mistakesTitle: { color: "#FF4B4B", fontWeight: "800", fontSize: 15 },
  mistakesSub: { fontSize: 12, marginTop: 2 },
  twoColRow: { flexDirection: "row", gap: 14, alignItems: "flex-start" },
  colHalf: { flex: 1 },
  adventureWrapper: { borderRadius: 16, marginVertical: 12, overflow: "hidden" },
  examCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    marginBottom: 12,
  },
  examTitle: { fontSize: 14, fontWeight: "800" },
  examSub: { fontSize: 12, marginTop: 2 },
  pathPreviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 18, fontWeight: "800" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  modalContent: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: "80%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: "bold" },
  notificationItem: { borderRadius: 12, padding: 14, marginBottom: 10, flexDirection: "row", alignItems: "center" },
  notificationTitle: { fontSize: 15, fontWeight: "700", marginBottom: 3 },
  notificationMessage: { fontSize: 13, marginBottom: 3 },
  notificationTime: { fontSize: 11 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, marginLeft: 8 },
  emptyNotifications: { textAlign: "center", marginTop: 20, fontSize: 14 },
});
