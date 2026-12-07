import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useLeaderboard } from "../contexts/LeaderboardContext";
import { useUser } from "../contexts/UserContext";
import { useTheme } from "../contexts/ThemeContext";
import { getJobRoleById } from "../data/jobRoles";
import { LeaderboardEntry, LeaderboardPeriod } from "../types/leaderboard";
import { RootStackParamList } from "../navigation/types";
import { getLeagueForXP, LEAGUE_TIERS } from "../utils/leagueUtils";
import TopResourceBar from "../components/TopResourceBar";

function getWeeklyTimeRemaining(): string {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun
  const daysUntilSunday = day === 0 ? 0 : 7 - day;
  const endOfWeek = new Date(now);
  endOfWeek.setDate(now.getDate() + daysUntilSunday);
  endOfWeek.setHours(23, 59, 59, 999);
  const diffMs = Math.max(0, endOfWeek.getTime() - now.getTime());
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  if (days > 0) return `${days}d ${hours}h left`;
  const mins = Math.floor((diffMs / (1000 * 60)) % 60);
  return `${hours}h ${mins}m left`;
}

export default function LeaderboardScreen() {
  const { leaderboardData, currentPeriod, loading, setPeriod } = useLeaderboard();
  const { user } = useUser();
  const { theme, colors } = useTheme();
  const isDark = theme === "dark";
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const leagueStatus = getLeagueForXP(user?.xp ?? 0);

  const roleObj = user?.selectedRole ? getJobRoleById(user.selectedRole) : undefined;
  const activePathLabel =
    user?.mode === "role" && user?.selectedRole
      ? roleObj?.displayName || user.selectedRole.replace(/_/g, " ")
      : user?.mode === "service" && user?.selectedService
      ? `AWS ${user.selectedService.toUpperCase()}`
      : "Choose AWS Path";

  const timeLeft = useMemo(() => getWeeklyTimeRemaining(), []);

  const periods: { key: LeaderboardPeriod; label: string }[] = [
    { key: "weekly", label: "Weekly" },
    { key: "monthly", label: "Monthly" },
    { key: "friends", label: "Friends" },
  ];

  const entries = leaderboardData?.entries ?? [];
  const topThree = entries.slice(0, 3);
  const totalEntries = entries.length;
  const promotionCount = totalEntries >= 6 ? 3 : totalEntries >= 3 ? 2 : 1;
  const demotionStartIndex =
    totalEntries >= 6 ? totalEntries - 3 : totalEntries >= 4 ? totalEntries - 1 : -1;

  const nextTierPct = leagueStatus.nextTier
    ? Math.min(
        100,
        Math.round(
          (((user?.xp ?? 0) - leagueStatus.tier.minXP) /
            Math.max(1, leagueStatus.nextTier.minXP - leagueStatus.tier.minXP)) *
            100
        )
      )
    : 100;

  const openEntryProfile = (entry: LeaderboardEntry) => {
    const isCurrentUser = entry.userId === user?.userId;
    if (isCurrentUser) {
      navigation.navigate("MainApp", { screen: "Profile" } as any);
    } else {
      navigation.navigate("UserProfile", {
        userId: entry.userId,
        name: entry.name,
        avatarUrl: entry.avatarUrl,
        level: 1,
        xp: entry.xpEarned,
        streakDays: 0,
        badgesCount: 0,
      });
    }
  };

  const renderPodiumSpot = (entry: LeaderboardEntry, place: 1 | 2 | 3) => {
    const isFirst = place === 1;
    const isCurrentUser = entry.userId === user?.userId;
    const medal = place === 1 ? "🥇" : place === 2 ? "🥈" : "🥉";
    const ringColor = place === 1 ? "#FFD700" : place === 2 ? "#C0C0C0" : "#CD7F32";

    return (
      <TouchableOpacity
        key={entry.userId}
        style={[
          styles.podiumCol,
          isFirst && styles.podiumColFirst,
        ]}
        onPress={() => openEntryProfile(entry)}
        activeOpacity={0.8}
      >
        <Text style={styles.podiumMedal}>{medal}</Text>
        <View
          style={[
            styles.podiumAvatarWrap,
            {
              borderColor: isCurrentUser ? "#FF9900" : ringColor,
              width: isFirst ? 68 : 54,
              height: isFirst ? 68 : 54,
            },
          ]}
        >
          <Image
            source={{ uri: entry.avatarUrl || "https://i.pravatar.cc/150?img=1" }}
            style={styles.podiumAvatar}
          />
        </View>
        <Text
          numberOfLines={1}
          style={[
            styles.podiumName,
            { color: isCurrentUser ? "#FF9900" : colors.text },
          ]}
        >
          {isCurrentUser ? "You" : entry.name}
        </Text>
        <Text style={[styles.podiumXP, { color: colors.textSecondary }]}>
          {entry.xpEarned} XP
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <TopResourceBar
          pathEmoji={roleObj?.icon || "☁️"}
          pathLabel={activePathLabel}
          streakDays={user?.streakDays ?? 0}
          xp={user?.xp ?? 0}
          gems={user?.gems ?? 500}
          hearts={user?.hearts ?? 5}
          onPressPath={() => navigation.navigate("ChangeLearningPath")}
        />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* League Tier Strip */}
          <View
            style={[
              styles.leagueCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tiersRow}
            >
              {LEAGUE_TIERS.map((tier) => {
                const isCurrent = tier.name === leagueStatus.tier.name;
                const unlocked = (user?.xp ?? 0) >= tier.minXP;
                return (
                  <View
                    key={tier.name}
                    style={[
                      styles.tierBadge,
                      {
                        minWidth: 74,
                        backgroundColor: isCurrent
                          ? isDark
                            ? "rgba(255, 153, 0, 0.16)"
                            : "#FFF4E5"
                          : colors.background,
                        borderColor: isCurrent ? "#FF9900" : colors.border,
                        opacity: unlocked ? 1 : 0.45,
                      },
                    ]}
                  >
                    <Ionicons
                      name="shield"
                      size={22}
                      color={unlocked ? tier.color : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.tierLabel,
                        { color: isCurrent ? "#FF9900" : colors.textSecondary },
                      ]}
                    >
                      {tier.name}
                    </Text>
                  </View>
                );
              })}
            </ScrollView>

            <View style={styles.leagueHeaderRow}>
              <View>
                <Text style={[styles.leagueTitle, { color: colors.text }]}>
                  {leagueStatus.tier.emoji} {leagueStatus.tier.name} League
                </Text>
                <Text style={[styles.leagueSub, { color: colors.textSecondary }]}>
                  {leagueStatus.nextTier
                    ? `${leagueStatus.xpToNext} XP to ${leagueStatus.nextTier.name} League`
                    : "Top AWS League reached!"}
                </Text>
              </View>
              <View style={styles.timerPill}>
                <Ionicons name="time-outline" size={14} color="#FF9900" />
                <Text style={styles.timerText}>{timeLeft}</Text>
              </View>
            </View>

            <View style={[styles.leagueTrack, { backgroundColor: colors.background }]}>
              <View
                style={[
                  styles.leagueFill,
                  { width: `${Math.max(5, nextTierPct)}%`, backgroundColor: leagueStatus.tier.color },
                ]}
              />
            </View>
          </View>

          {/* Period Selector */}
          <View
            style={[
              styles.periodSelector,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {periods.map((period) => {
              const active = currentPeriod === period.key;
              return (
                <TouchableOpacity
                  key={period.key}
                  style={[styles.periodButton, active && { backgroundColor: "#FF9900" }]}
                  onPress={() => setPeriod(period.key)}
                >
                  <Text
                    style={[
                      styles.periodText,
                      { color: active ? "#111A24" : colors.textSecondary },
                    ]}
                  >
                    {period.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.accent} />
            </View>
          ) : (
            <>
              {/* Top-3 Duolingo Podium */}
              {topThree.length === 3 && (
                <View
                  style={[
                    styles.podiumCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  {renderPodiumSpot(topThree[1], 2)}
                  {renderPodiumSpot(topThree[0], 1)}
                  {renderPodiumSpot(topThree[2], 3)}
                </View>
              )}

              {/* Promotion Zone Header */}
              {currentPeriod !== "friends" && entries.length > 0 && (
                <View style={styles.zoneBanner}>
                  <View style={[styles.zoneLine, { backgroundColor: "#58CC02" }]} />
                  <Text style={[styles.zoneText, { color: "#58CC02" }]}>
                    ▲ PROMOTION ZONE (TOP {promotionCount})
                  </Text>
                  <View style={[styles.zoneLine, { backgroundColor: "#58CC02" }]} />
                </View>
              )}

              {/* Ranked Entries */}
              {entries.map((entry, idx) => {
                const isCurrentUser = entry.userId === user?.userId;
                const isTopThree = entry.rank <= 3;
                const inPromotionZone = currentPeriod !== "friends" && idx < promotionCount;
                const inDemotionZone =
                  currentPeriod !== "friends" &&
                  demotionStartIndex !== -1 &&
                  idx >= demotionStartIndex;
                const showSafeDivider =
                  currentPeriod !== "friends" &&
                  idx === promotionCount &&
                  (demotionStartIndex === -1 || idx < demotionStartIndex);
                const showDemotionDivider =
                  currentPeriod !== "friends" &&
                  demotionStartIndex !== -1 &&
                  idx === demotionStartIndex;

                return (
                  <React.Fragment key={entry.userId}>
                    {showSafeDivider && (
                      <View style={styles.zoneBanner}>
                        <View style={[styles.zoneLine, { backgroundColor: colors.border }]} />
                        <Text style={[styles.zoneText, { color: colors.textSecondary }]}>
                          SAFE ZONE
                        </Text>
                        <View style={[styles.zoneLine, { backgroundColor: colors.border }]} />
                      </View>
                    )}

                    {showDemotionDivider && (
                      <View style={styles.zoneBanner}>
                        <View style={[styles.zoneLine, { backgroundColor: "#FF4B4B" }]} />
                        <Text style={[styles.zoneText, { color: "#FF4B4B" }]}>
                          ▼ DEMOTION ZONE
                        </Text>
                        <View style={[styles.zoneLine, { backgroundColor: "#FF4B4B" }]} />
                      </View>
                    )}

                    <TouchableOpacity
                      onPress={() => openEntryProfile(entry)}
                      activeOpacity={0.75}
                    >
                      <View
                        style={[
                          styles.entryCard,
                          {
                            backgroundColor: colors.card,
                            borderColor: isCurrentUser ? "#FF9900" : colors.border,
                            borderLeftWidth: inPromotionZone || inDemotionZone ? 4 : 1,
                            borderLeftColor: inPromotionZone
                              ? "#58CC02"
                              : inDemotionZone
                              ? "#FF4B4B"
                              : isCurrentUser
                              ? "#FF9900"
                              : colors.border,
                          },
                          isCurrentUser && { borderWidth: 2 },
                        ]}
                      >
                        <View style={styles.rankContainer}>
                          {isTopThree ? (
                            <Text style={styles.rankMedal}>
                              {entry.rank === 1 ? "🥇" : entry.rank === 2 ? "🥈" : "🥉"}
                            </Text>
                          ) : (
                            <Text style={[styles.rankNumber, { color: colors.textSecondary }]}>
                              {entry.rank}
                            </Text>
                          )}
                        </View>

                        <Image
                          source={{ uri: entry.avatarUrl || "https://i.pravatar.cc/150?img=1" }}
                          style={styles.avatar}
                        />

                        <View style={styles.userInfo}>
                          <Text
                            style={[
                              styles.userName,
                              { color: isCurrentUser ? "#FF9900" : colors.text },
                            ]}
                          >
                            {isCurrentUser ? `${user?.name} (You)` : entry.name}
                          </Text>
                          <Text style={[styles.userScore, { color: colors.textSecondary }]}>
                            {entry.score.toLocaleString()} pts
                          </Text>
                        </View>

                        <View style={[styles.xpBadge, { backgroundColor: colors.background }]}>
                          <Ionicons name="flash" size={14} color="#FF9900" />
                          <Text style={[styles.xpText, { color: colors.text }]}>
                            {entry.xpEarned} XP
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  </React.Fragment>
                );
              })}

              {currentPeriod !== "friends" && entries.length > 0 && demotionStartIndex === -1 && (
                <View style={styles.zoneBanner}>
                  <View style={[styles.zoneLine, { backgroundColor: "#FF4B4B" }]} />
                  <Text style={[styles.zoneText, { color: "#FF4B4B" }]}>
                    ▼ DEMOTION ZONE
                  </Text>
                  <View style={[styles.zoneLine, { backgroundColor: "#FF4B4B" }]} />
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    borderBottomWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    alignItems: "center",
  },
  container: {
    width: "100%",
    maxWidth: 820,
  },
  leagueCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
    marginBottom: 14,
  },
  tiersRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
    marginBottom: 14,
  },
  tierBadge: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  tierEmoji: {
    fontSize: 18,
    marginBottom: 2,
  },
  tierLabel: {
    fontSize: 10,
    fontWeight: "800",
  },
  leagueHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  leagueTitle: {
    fontSize: 18,
    fontWeight: "900",
  },
  leagueSub: {
    fontSize: 12,
    marginTop: 2,
  },
  timerPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 153, 0, 0.14)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    gap: 4,
  },
  timerText: {
    color: "#FF9900",
    fontSize: 12,
    fontWeight: "800",
  },
  leagueTrack: {
    height: 10,
    borderRadius: 999,
    overflow: "hidden",
  },
  leagueFill: {
    height: "100%",
    borderRadius: 999,
  },
  periodSelector: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    marginBottom: 14,
    gap: 6,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
  },
  periodText: {
    fontSize: 14,
    fontWeight: "800",
  },
  loadingContainer: {
    paddingVertical: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  podiumCard: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    borderRadius: 18,
    borderWidth: 1,
    borderBottomWidth: 3,
    paddingVertical: 16,
    paddingHorizontal: 10,
    marginBottom: 14,
  },
  podiumCol: {
    alignItems: "center",
    flex: 1,
  },
  podiumColFirst: {
    marginBottom: 10,
  },
  podiumMedal: {
    fontSize: 20,
    marginBottom: 4,
  },
  podiumAvatarWrap: {
    borderRadius: 999,
    borderWidth: 3,
    overflow: "hidden",
    marginBottom: 6,
  },
  podiumAvatar: {
    width: "100%",
    height: "100%",
  },
  podiumName: {
    fontSize: 13,
    fontWeight: "800",
    maxWidth: 96,
  },
  podiumXP: {
    fontSize: 12,
    fontWeight: "700",
  },
  zoneBanner: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
    gap: 8,
  },
  zoneLine: {
    flex: 1,
    height: 2,
    opacity: 0.5,
  },
  zoneText: {
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.6,
  },
  entryCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderBottomWidth: 3,
    marginBottom: 10,
  },
  rankContainer: {
    width: 36,
    alignItems: "center",
  },
  rankMedal: {
    fontSize: 22,
  },
  rankNumber: {
    fontSize: 15,
    fontWeight: "800",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 2,
  },
  userScore: {
    fontSize: 12,
    fontWeight: "600",
  },
  xpBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 4,
  },
  xpText: {
    fontSize: 13,
    fontWeight: "800",
  },
});
