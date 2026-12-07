import React, { useState, useMemo, useRef } from "react";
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
import DailyQuestsCard from "../components/DailyQuestsCard";
import LearningPathMap, { UnitSummary } from "../components/LearningPathMap";
import { GuidebookNotebookIcon } from "../components/PathArtworks";
import TopResourceBar from "../components/TopResourceBar";
import { useUser } from "../contexts/UserContext";
import type { Badge } from "../contexts/UserContext";
import { useLesson } from "../contexts/LessonContext";
import { useTheme } from "../contexts/ThemeContext";
import { getLessonsByRole, getLessonsByService, lessons as allLessons } from "../data/lessons";
import { getJobRoleById } from "../data/jobRoles";
import { getLeagueForXP } from "../utils/leagueUtils";
import { computeAwsMasteryScore } from "../utils/masteryScore";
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
  const isDesktopWeb = width >= 900;
  const scrollRef = useRef<any>(null);

  const [notificationModalVisible, setNotificationModalVisible] = useState(false);
  const [readBadgeIds, setReadBadgeIds] = useState<Set<string>>(new Set());
  const [, setRefreshKey] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [unitLayouts, setUnitLayouts] = useState<{ unit: UnitSummary; y: number }[]>([]);
  const [activeNodeY, setActiveNodeY] = useState(0);
  const [externalGuidebookUnitIndex, setExternalGuidebookUnitIndex] = useState<number | null>(null);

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
    if (!user) return allLessons.slice(0, 10);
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
  const completedLessonsCount = Object.values(lessonProgress).filter(
    (p) => p.completed
  ).length;
  const masteryScore = computeAwsMasteryScore(user.xp, completedLessonsCount);

  const avatarInitial = (user.name || user.email || "N").trim()[0]?.toUpperCase() || "N";

  const stickyUnit: UnitSummary | null = useMemo(() => {
    if (unitLayouts.length === 0) return null;
    const sorted = [...unitLayouts].sort((a, b) => a.y - b.y);
    let current = sorted[0].unit;
    for (const item of sorted) {
      if (scrollY + 12 >= item.y) {
        current = item.unit;
      }
    }
    return current;
  }, [unitLayouts, scrollY]);

  const showScrollDownToActive = activeNodeY > 140 && scrollY < activeNodeY - 120;

  const ResourceStrip = () => (
    <TopResourceBar
      compactHome={!isDesktopWeb}
      avatarText={avatarInitial}
      onPressAvatar={() => navigation.navigate("Profile")}
      pathEmoji={roleObj?.icon || "☁️"}
      pathLabel={activePathLabel}
      masteryScore={masteryScore}
      streakDays={user.streakDays}
      streakFreezes={user.boosters?.streakProtectors ?? 0}
      xp={user.xp}
      gems={user.gems ?? 500}
      hearts={user.hearts ?? 5}
      onPressPath={() => navigation.navigate("ChangeLearningPath")}
      onOpenShop={() => navigation.navigate("Quests")}
    />
  );

  const RightSidebar = () => (
    <View style={styles.sidebar}>
      {/* Weekly League Card (Duolingo style) */}
      <TouchableOpacity
        onPress={() => navigation.navigate("Leagues")}
        style={[styles.sideCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <View style={styles.sideCardHeader}>
          <Text style={[styles.sideCardTitle, { color: colors.text }]}>
            {leagueStatus.tier.emoji} {leagueStatus.tier.name} League
          </Text>
          <Text style={{ color: colors.accent, fontWeight: "800", fontSize: 12 }}>
            VIEW →
          </Text>
        </View>
        <Text style={[styles.sideCardSub, { color: colors.textSecondary }]}>
          {leagueStatus.nextTier
            ? `Earn ${leagueStatus.xpToNext} more XP to reach ${leagueStatus.nextTier.name}`
            : "You reached the top AWS League!"}
        </Text>
      </TouchableOpacity>

      {/* Daily Quests Card */}
      <DailyQuestsCard
        dailyXP={user.dailyXP ?? 0}
        lessonsCompletedToday={
          Object.values(lessonProgress).filter((p) => p.completed).length
        }
        streakDays={user.streakDays}
      />

      {/* Practice Mistakes */}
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

      {/* Certification Mock Exam */}
      {user.mode === "role" && user.selectedRole && (
        <TouchableOpacity
          onPress={() =>
            navigation.navigate("CertificationExam", {
              roleId: user.selectedRole,
              title: `${activePathLabel} Exam`,
            })
          }
          style={[styles.sideCard, { backgroundColor: colors.card, borderColor: colors.accent }]}
        >
          <View style={styles.sideCardHeader}>
            <Text style={[styles.sideCardTitle, { color: colors.text }]}>
              🎓 AWS Mock Exam
            </Text>
            <Ionicons name="arrow-forward-circle" size={20} color="#FF9900" />
          </View>
          <Text style={[styles.sideCardSub, { color: colors.textSecondary }]}>
            Timed 10-question practice with domain score breakdown
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={theme === "dark" ? "light-content" : "dark-content"} />

      {/* Mobile Top Sticky Resource Bar (borderless like Duolingo) */}
      {!isDesktopWeb && (
        <View style={[styles.topBar, { borderBottomWidth: 0, backgroundColor: colors.background }]}>
          <ResourceStrip />
        </View>
      )}

      {/* Pinned Sticky Unit Header Banner when scrolling */}
      {!isDesktopWeb && stickyUnit && scrollY > 18 && (
        <View style={styles.stickyBannerWrap}>
          <View
            style={[
              styles.stickyBanner,
              {
                backgroundColor: stickyUnit.bg,
                borderBottomColor: stickyUnit.lip,
              },
            ]}
          >
            <View style={styles.stickyBannerTextCol}>
              <Text style={styles.stickyUnitLabel}>
                SECTION 1, UNIT {stickyUnit.unitIndex}
              </Text>
              <Text style={styles.stickyUnitTitle} numberOfLines={1}>
                Master {stickyUnit.service}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setExternalGuidebookUnitIndex(stickyUnit.unitIndex)}
              style={styles.stickyGuidebookBtn}
              accessibilityLabel="Open Sticky Unit Guidebook"
            >
              <GuidebookNotebookIcon />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollContent}
        onScroll={(e) => setScrollY(e.nativeEvent.contentOffset.y)}
        scrollEventThrottle={16}
      >
        <View style={[styles.pageContainer, isDesktopWeb && styles.desktopLayout]}>
          {/* Center Column: Pure Duolingo Winding AWS Path */}
          <View style={[styles.pathColumn, isDesktopWeb && styles.desktopPathColumn]}>
            {mistakes.length > 0 && !isDesktopWeb && (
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
                    Earn +1 Heart by fixing missed questions
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#FF4B4B" />
              </TouchableOpacity>
            )}

            <LearningPathMap
              lessons={pathLessons}
              isLessonCompleted={isLessonCompleted}
              showMascot
              onUnitLayouts={setUnitLayouts}
              onActiveNodeY={setActiveNodeY}
              externalGuidebookUnitIndex={externalGuidebookUnitIndex}
              onCloseExternalGuidebook={() => setExternalGuidebookUnitIndex(null)}
              onSelectLesson={(lesson) =>
                navigation.navigate("LessonPlayer", { lessonId: lesson.lessonId })
              }
              onSelectAdventure={() =>
                navigation.navigate("Adventure", { adventureId: "s3_adventure_1" })
              }
            />
          </View>

          {/* Web Right Sidebar (matches Duolingo Desktop Home) */}
          {isDesktopWeb && (
            <View style={styles.desktopSidebarColumn}>
              <View style={[styles.webResourceBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <ResourceStrip />
              </View>
              <RightSidebar />
            </View>
          )}
        </View>
      </ScrollView>

      {/* Top-Left Floating Streak Days Badge (matches Duolingo 25 days badge) */}
      {!isDesktopWeb && (
        <TouchableOpacity
          onPress={() => navigation.navigate("Profile")}
          activeOpacity={0.88}
          style={[
            styles.floatingStreakBadge,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          accessibilityLabel={`${user.streakDays} days streak`}
        >
          <View style={styles.floatingStreakIconArea}>
            <Ionicons name="flame" size={26} color="#FF9600" />
          </View>
          <View style={styles.floatingStreakPill}>
            <Text style={styles.floatingStreakPillText}>
              {user.streakDays} days
            </Text>
          </View>
        </TouchableOpacity>
      )}

      {/* Duolingo Floating Smart Scroll-to-Active (↓ / ↑) Button */}
      <TouchableOpacity
        onPress={() =>
          scrollRef.current?.scrollTo({
            y: showScrollDownToActive ? Math.max(0, activeNodeY - 110) : 0,
            animated: true,
          })
        }
        style={[
          styles.floatingJumpBtn,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
        accessibilityLabel={
          showScrollDownToActive
            ? "Scroll to active lesson"
            : "Scroll to top of learning path"
        }
      >
        <Ionicons
          name={showScrollDownToActive ? "arrow-down" : "arrow-up"}
          size={20}
          color="#1CB0F6"
        />
      </TouchableOpacity>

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
  },
  resourceRow: {
    width: "100%",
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
    maxWidth: 155,
  },
  pathEmoji: { fontSize: 15 },
  pathLabel: { fontSize: 12, fontWeight: "800", flexShrink: 1 },
  statsGroup: { flexDirection: "row", alignItems: "center", gap: 10 },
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
  pageContainer: { width: "100%", maxWidth: 1040 },
  desktopLayout: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 28,
  },
  pathColumn: { flex: 1 },
  desktopPathColumn: { maxWidth: 620 },
  desktopSidebarColumn: { width: 350, gap: 14 },
  webResourceBox: {
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
  },
  sidebar: { gap: 14 },
  sideCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
  },
  sideCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  sideCardTitle: { fontSize: 16, fontWeight: "800" },
  sideCardSub: { fontSize: 13, lineHeight: 18 },
  mistakesBanner: {
    backgroundColor: "rgba(255, 75, 75, 0.14)",
    borderColor: "#FF4B4B",
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  mistakesTitle: { color: "#FF4B4B", fontWeight: "800", fontSize: 15 },
  mistakesSub: { fontSize: 12, marginTop: 2 },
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
  floatingJumpBtn: {
    position: "absolute",
    right: 18,
    bottom: 18,
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderBottomWidth: 4,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
  },
  stickyBannerWrap: {
    paddingHorizontal: 16,
    paddingBottom: 6,
    zIndex: 20,
  },
  stickyBanner: {
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "stretch",
    borderBottomWidth: 4,
    overflow: "hidden",
  },
  stickyBannerTextCol: {
    flex: 1,
    paddingHorizontal: 18,
    paddingVertical: 12,
    justifyContent: "center",
  },
  stickyUnitLabel: {
    color: "rgba(255,255,255,0.86)",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  stickyUnitTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "900",
    marginTop: 2,
  },
  stickyGuidebookBtn: {
    width: 58,
    alignItems: "center",
    justifyContent: "center",
    borderLeftWidth: 1.5,
    borderLeftColor: "rgba(0,0,0,0.14)",
  },
  floatingStreakBadge: {
    position: "absolute",
    left: 16,
    top: 138,
    width: 58,
    borderRadius: 14,
    borderWidth: 1.5,
    overflow: "hidden",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    zIndex: 15,
  },
  floatingStreakIconArea: {
    paddingVertical: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  floatingStreakPill: {
    width: "100%",
    backgroundColor: "#1CB0F6",
    paddingVertical: 3,
    alignItems: "center",
  },
  floatingStreakPillText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "900",
  },
});
