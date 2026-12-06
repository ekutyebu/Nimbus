import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import { useUser, Badge } from "../contexts/UserContext";
import { useLesson } from "../contexts/LessonContext";
import { useTheme } from "../contexts/ThemeContext";
import { computeAchievementProgress } from "../utils/achievementTiers";

const formatDate = (isoString: string): string => {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "Unknown date";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const sortBadgesDescending = (badges: Badge[]): Badge[] =>
  [...badges].sort(
    (a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime()
  );

const BadgesScreen: React.FC = () => {
  const { user, loading } = useUser();
  const { progress } = useLesson();
  const { colors } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: colors.text }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  const badges = user ? sortBadgesDescending(user.badges) : [];
  const lessonsCompleted = Object.values(progress).filter((p) => p.completed).length;
  const tieredAchievements = computeAchievementProgress({
    streakDays: user?.streakDays ?? 0,
    xp: user?.xp ?? 0,
    lessonsCompleted,
    gems: user?.gems ?? 500,
    level: user?.level ?? 1,
  });

  const renderTieredHeader = () => (
    <View style={styles.tieredSection}>
      <Text style={[styles.sectionHeading, { color: colors.text }]}>
        Tiered Achievements
      </Text>
      {tieredAchievements.map((ach) => {
        const stars = "★".repeat(ach.tierLevel) + "☆".repeat(5 - ach.tierLevel);
        return (
          <View
            key={ach.id}
            style={[
              styles.tierCard,
              { backgroundColor: colors.card, borderColor: ach.tierColor },
            ]}
          >
            <View style={styles.tierTopRow}>
              <View style={styles.tierTitleGroup}>
                <Text style={styles.tierIcon}>{ach.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.tierTitle, { color: colors.text }]}>
                    {ach.title}
                  </Text>
                  <Text style={[styles.tierDesc, { color: colors.textSecondary }]}>
                    {ach.description}
                  </Text>
                </View>
              </View>
              <View style={[styles.tierPill, { backgroundColor: ach.tierColor }]}>
                <Text style={styles.tierPillText}>{ach.tierName.toUpperCase()}</Text>
              </View>
            </View>

            <View style={styles.tierProgressRow}>
              <View style={[styles.tierTrack, { backgroundColor: colors.background }]}>
                <View
                  style={[
                    styles.tierFill,
                    { width: `${Math.max(4, ach.progressPct)}%`, backgroundColor: ach.tierColor },
                  ]}
                />
              </View>
              <Text style={[styles.tierCount, { color: colors.textSecondary }]}>
                {ach.current}/{ach.nextTarget}
              </Text>
            </View>

            <View style={styles.tierFooter}>
              <Text style={[styles.starsText, { color: ach.tierColor }]}>{stars}</Text>
              <Text style={[styles.nextTierText, { color: colors.textSecondary }]}>
                {ach.nextTierName ? `Next: ${ach.nextTierName}` : "Max Tier Reached!"}
              </Text>
            </View>
          </View>
        );
      })}
      {badges.length > 0 && (
        <Text style={[styles.sectionHeading, { color: colors.text, marginTop: 10 }]}>
          Level & Milestone Badges
        </Text>
      )}
    </View>
  );

  const renderBadgeRow = ({ item }: { item: Badge }) => (
    <TouchableOpacity
      style={[styles.badgeRow, { backgroundColor: colors.card }]}
      onPress={() => navigation.navigate("BadgeDetails", { badgeLevel: item.level })}
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, earned ${formatDate(item.receivedAt)}, ${item.xpEarned} XP`}
    >
      <View style={styles.badgeInfo}>
        <Text style={[styles.badgeName, { color: colors.text }]}>{item.name}</Text>
        <Text style={[styles.badgeDate, { color: colors.textSecondary }]}>
          {formatDate(item.receivedAt)}
        </Text>
      </View>
      <View style={styles.badgeXp}>
        <Text style={[styles.xpText, { color: colors.accent }]}>{item.xpEarned} XP</Text>
        <Ionicons name="chevron-forward-outline" size={18} color={colors.textSecondary} />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Go back">
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Badges</Text>
        <View style={{ width: 24 }} />
      </View>
      <FlatList
        data={badges}
        keyExtractor={(item) => String(item.level)}
        renderItem={renderBadgeRow}
        ListHeaderComponent={renderTieredHeader}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="ribbon-outline" size={48} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Complete lessons to unlock level & milestone badges!
            </Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
};

export default BadgesScreen;

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 20, fontWeight: "bold" },
  listContent: { padding: 16 },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },
  badgeInfo: { flex: 1 },
  badgeName: { fontSize: 16, fontWeight: "600" },
  badgeDate: { fontSize: 13, marginTop: 4 },
  badgeXp: { flexDirection: "row", alignItems: "center", gap: 6 },
  xpText: { fontSize: 14, fontWeight: "600" },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    paddingVertical: 24,
  },
  emptyText: { fontSize: 16, textAlign: "center", marginTop: 16 },
  tieredSection: {
    marginBottom: 8,
    gap: 10,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 4,
  },
  tierCard: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
  },
  tierTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 10,
  },
  tierTitleGroup: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  tierIcon: {
    fontSize: 24,
  },
  tierTitle: {
    fontSize: 15,
    fontWeight: "800",
  },
  tierDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  tierPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tierPillText: {
    color: "#111A24",
    fontSize: 10,
    fontWeight: "900",
  },
  tierProgressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 6,
  },
  tierTrack: {
    flex: 1,
    height: 8,
    borderRadius: 999,
    overflow: "hidden",
  },
  tierFill: {
    height: "100%",
    borderRadius: 999,
  },
  tierCount: {
    fontSize: 12,
    fontWeight: "700",
  },
  tierFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  starsText: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1,
  },
  nextTierText: {
    fontSize: 11,
    fontWeight: "600",
  },
});
