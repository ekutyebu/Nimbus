import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useUser } from "../contexts/UserContext";
import { useLesson } from "../contexts/LessonContext";
import { useTheme } from "../contexts/ThemeContext";
import { useLeaderboard } from "../contexts/LeaderboardContext";
import { getJobRoleById } from "../data/jobRoles";
import TopResourceBar from "../components/TopResourceBar";
import AdventureCard from "../components/AdventureCard";
import FriendQuestCard from "../components/FriendQuestCard";

type SubTab = "quests" | "shop";

type QuestItem = {
  id: string;
  title: string;
  current: number;
  target: number;
  rewardXP: number;
  rewardGems: number;
  icon: keyof typeof Ionicons.glyphMap;
};

const CLAIMED_QUESTS_KEY_PREFIX = "@nimbus_claimed_quests_";
const FRIEND_QUEST_KEY_PREFIX = "@nimbus_friend_quest_";

const getTodayKey = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${CLAIMED_QUESTS_KEY_PREFIX}${y}-${m}-${d}`;
};

const getWeekKey = () => {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const days = Math.floor((now.getTime() - startOfYear.getTime()) / 86400000);
  const week = Math.ceil((days + startOfYear.getDay() + 1) / 7);
  return `${FRIEND_QUEST_KEY_PREFIX}${now.getFullYear()}-W${week}`;
};

const QuestsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user, updateUser, addXP, addGems } = useUser();
  const { progress } = useLesson();
  const { leaderboardData } = useLeaderboard();
  const { theme, colors } = useTheme();
  const isDark = theme === "dark";

  const [activeTab, setActiveTab] = useState<SubTab>("quests");
  const [claimedIds, setClaimedIds] = useState<string[]>([]);
  const [friendQuestClaimed, setFriendQuestClaimed] = useState(false);
  const [friendNudged, setFriendNudged] = useState(false);
  const [friendGiftSent, setFriendGiftSent] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [chestScale] = useState(() => new Animated.Value(1));

  const roleObj = user?.selectedRole ? getJobRoleById(user.selectedRole) : undefined;
  const activePathLabel =
    user?.mode === "role" && user?.selectedRole
      ? roleObj?.displayName || user.selectedRole.replace(/_/g, " ")
      : user?.mode === "service" && user?.selectedService
      ? `AWS ${user.selectedService.toUpperCase()}`
      : "Choose AWS Path";

  const lessonsCompleted = Object.values(progress).filter((p) => p.completed).length;
  const dailyXP = user?.dailyXP ?? 0;
  const streakDays = user?.streakDays ?? 0;
  const xpBalance = user?.xp ?? 0;
  const gemsBalance = user?.gems ?? 500;
  const hearts = user?.hearts ?? 5;
  const streakProtectors = user?.boosters?.streakProtectors ?? 0;
  const doubleXpCount = user?.boosters?.doubleXp ?? 0;

  useEffect(() => {
    AsyncStorage.getItem(getTodayKey())
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setClaimedIds(parsed);
        }
      })
      .catch(() => {});

    AsyncStorage.getItem(getWeekKey())
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.claimed) setFriendQuestClaimed(true);
          if (parsed?.nudged) setFriendNudged(true);
          if (parsed?.giftSent) setFriendGiftSent(true);
        }
      })
      .catch(() => {});
  }, []);

  const quests: QuestItem[] = useMemo(
    () => [
      {
        id: "quest_xp",
        title: "Earn 50 XP today",
        current: Math.min(dailyXP, 50),
        target: 50,
        rewardXP: 25,
        rewardGems: 20,
        icon: "flash",
      },
      {
        id: "quest_lessons",
        title: "Complete 2 AWS lessons",
        current: Math.min(lessonsCompleted, 2),
        target: 2,
        rewardXP: 35,
        rewardGems: 25,
        icon: "book",
      },
      {
        id: "quest_streak",
        title: "Keep your streak alive",
        current: streakDays > 0 ? 1 : 0,
        target: 1,
        rewardXP: 20,
        rewardGems: 15,
        icon: "flame",
      },
    ],
    [dailyXP, lessonsCompleted, streakDays]
  );

  const claimableCount = quests.filter(
    (q) => q.current >= q.target && !claimedIds.includes(q.id)
  ).length;

  const now = new Date();
  const monthName = now.toLocaleString("en-US", { month: "long" });
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(1, daysInMonth - now.getDate() + 1);
  const monthlyProgress = Math.min(35, lessonsCompleted * 5 + claimedIds.length * 5);
  const monthlyPct = Math.round((monthlyProgress / 35) * 100);

  const showFeedback = (text: string, ok: boolean) => {
    setBannerMessage({ text, ok });
  };

  const handleClaimQuest = async (quest: QuestItem) => {
    if (quest.current < quest.target || claimedIds.includes(quest.id)) return;
    const nextClaimed = [...claimedIds, quest.id];
    setClaimedIds(nextClaimed);

    Animated.sequence([
      Animated.timing(chestScale, { toValue: 1.15, duration: 120, useNativeDriver: true }),
      Animated.timing(chestScale, { toValue: 1, duration: 140, useNativeDriver: true }),
    ]).start();

    try {
      await AsyncStorage.setItem(getTodayKey(), JSON.stringify(nextClaimed));
      await addXP(quest.rewardXP);
      await addGems(quest.rewardGems);
      showFeedback(
        `Chest opened! +${quest.rewardXP} XP and +${quest.rewardGems} 💎 added to your AWS profile.`,
        true
      );
    } catch {
      showFeedback("Could not claim reward right now.", false);
    }
  };

  const realPeer = leaderboardData?.entries?.find((e) => e.userId !== user?.userId);
  const partnerName = realPeer ? realPeer.name : "Solo Quest (Invite a Friend)";
  const partnerLessons = realPeer ? Math.min(5, Math.floor((realPeer.xpEarned || 0) / 50)) : 0;

  const handleNudgeFriend = async () => {
    setFriendNudged(true);
    await AsyncStorage.setItem(
      getWeekKey(),
      JSON.stringify({ claimed: friendQuestClaimed, nudged: true, giftSent: friendGiftSent })
    ).catch(() => {});
    showFeedback(
      realPeer
        ? `Nudged ${realPeer.name}! Your squad is one step closer to +50 💎.`
        : "Keep completing lessons to finish your weekly quest!",
      true
    );
  };

  const handleSendGift = async () => {
    if (friendGiftSent) return;
    const cost = 20;
    if (gemsBalance < cost) {
      showFeedback(`Need ${cost - gemsBalance} more 💎 to send a Friend Quest gift.`, false);
      return;
    }
    setFriendGiftSent(true);
    await updateUser({ gems: gemsBalance - cost });
    await AsyncStorage.setItem(
      getWeekKey(),
      JSON.stringify({ claimed: friendQuestClaimed, nudged: friendNudged, giftSent: true })
    ).catch(() => {});
    showFeedback(
      realPeer
        ? `Sent a +2x XP gift to ${realPeer.name} for 20 💎!`
        : "Weekly Quest boost gift activated!",
      true
    );
  };

  const handleClaimFriendQuest = async () => {
    if (friendQuestClaimed) return;
    setFriendQuestClaimed(true);
    await AsyncStorage.setItem(
      getWeekKey(),
      JSON.stringify({ claimed: true, nudged: friendNudged })
    ).catch(() => {});
    await updateUser({
      gems: gemsBalance + 50,
      boosters: {
        doubleXp: doubleXpCount + 1,
        streakProtectors,
      },
    });
    showFeedback("Friend Quest complete! +50 💎 and a 2x XP Booster added!", true);
  };

  const handleBuyStreakFreeze = async () => {
    const cost = 200;
    if (streakProtectors >= 2) {
      showFeedback("You already have the maximum 2 Streak Freezes equipped.", false);
      return;
    }
    if (gemsBalance < cost) {
      showFeedback(`Need ${cost - gemsBalance} more 💎 for a Streak Freeze.`, false);
      return;
    }
    await updateUser({
      gems: gemsBalance - cost,
      boosters: {
        doubleXp: doubleXpCount,
        streakProtectors: streakProtectors + 1,
      },
    });
    showFeedback("Streak Freeze equipped! Your AWS streak is protected.", true);
  };

  const handleBuyDoubleXp = async () => {
    const cost = 150;
    if (gemsBalance < cost) {
      showFeedback(`Need ${cost - gemsBalance} more 💎 for a Double XP Boost.`, false);
      return;
    }
    await updateUser({
      gems: gemsBalance - cost,
      boosters: {
        doubleXp: doubleXpCount + 1,
        streakProtectors,
      },
    });
    showFeedback("Double XP Boost added! Activate it in your next AWS lesson.", true);
  };

  const handleRefillHearts = async () => {
    const cost = 100;
    if (hearts >= 5) {
      showFeedback("Your hearts are already full (5/5).", false);
      return;
    }
    if (gemsBalance < cost) {
      showFeedback(`Need ${cost - gemsBalance} more 💎 to refill hearts.`, false);
      return;
    }
    await updateUser({
      gems: gemsBalance - cost,
      hearts: 5,
    });
    showFeedback("Hearts refilled to 5/5! Ready for more AWS challenges.", true);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <TopResourceBar
          pathEmoji={roleObj?.icon || "☁️"}
          pathLabel={activePathLabel}
          streakDays={streakDays}
          xp={xpBalance}
          gems={gemsBalance}
          hearts={hearts}
          onPressPath={() => navigation.navigate("ChangeLearningPath")}
        />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* Duolingo-style Quests / Shop Sub-Tab Switcher */}
          <View
            style={[
              styles.tabSwitcher,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.tabBtn,
                activeTab === "quests" && { backgroundColor: "#FF9900" },
              ]}
              onPress={() => {
                setActiveTab("quests");
                setBannerMessage(null);
              }}
            >
              <Ionicons
                name="trophy"
                size={16}
                color={activeTab === "quests" ? "#111A24" : colors.textSecondary}
              />
              <Text
                style={[
                  styles.tabBtnText,
                  { color: activeTab === "quests" ? "#111A24" : colors.text },
                ]}
              >
                Quests {claimableCount > 0 ? `(${claimableCount})` : ""}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tabBtn,
                activeTab === "shop" && { backgroundColor: "#FF9900" },
              ]}
              onPress={() => {
                setActiveTab("shop");
                setBannerMessage(null);
              }}
            >
              <Ionicons
                name="cart"
                size={16}
                color={activeTab === "shop" ? "#111A24" : colors.textSecondary}
              />
              <Text
                style={[
                  styles.tabBtnText,
                  { color: activeTab === "shop" ? "#111A24" : colors.text },
                ]}
              >
                AWS Shop
              </Text>
            </TouchableOpacity>
          </View>

          {bannerMessage && (
            <View
              style={[
                styles.feedbackBanner,
                {
                  backgroundColor: bannerMessage.ok
                    ? isDark
                      ? "rgba(88, 204, 2, 0.16)"
                      : "#EEFCE3"
                    : isDark
                    ? "rgba(255, 75, 75, 0.16)"
                    : "#FFEAEA",
                  borderColor: bannerMessage.ok ? "#58CC02" : "#FF4B4B",
                },
              ]}
            >
              <Ionicons
                name={bannerMessage.ok ? "checkmark-circle" : "alert-circle"}
                size={18}
                color={bannerMessage.ok ? "#58CC02" : "#FF4B4B"}
              />
              <Text style={[styles.feedbackText, { color: colors.text }]}>
                {bannerMessage.text}
              </Text>
            </View>
          )}

          {activeTab === "quests" ? (
            <>
              {/* Monthly AWS Challenge Banner */}
              <View
                style={[
                  styles.monthlyCard,
                  {
                    backgroundColor: isDark ? "#1B263B" : "#232F3E",
                    borderColor: "#FF9900",
                  },
                ]}
              >
                <View style={styles.monthlyHeader}>
                  <View style={styles.monthlyBadgePill}>
                    <Ionicons name="calendar-outline" size={14} color="#111A24" />
                    <Text style={styles.monthlyBadgeText}>
                      {monthName.toUpperCase()} CHALLENGE • {daysLeft}D LEFT
                    </Text>
                  </View>
                  <Ionicons name="ribbon" size={26} color="#FF9900" />
                </View>

                <Text style={styles.monthlyTitle}>{monthName} AWS Quest</Text>
                <Text style={styles.monthlySubtitle}>
                  Earn 35 Quest Points to unlock the {monthName} Cloud Architect Badge.
                </Text>

                <View style={styles.monthlyProgressRow}>
                  <View style={styles.monthlyTrack}>
                    <View
                      style={[
                        styles.monthlyFill,
                        { width: `${Math.max(4, monthlyPct)}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.monthlyCount}>{monthlyProgress}/35 QP</Text>
                </View>
              </View>

              {/* Weekly Friend Quest */}
              <FriendQuestCard
                partnerName={partnerName}
                partnerLessons={partnerLessons}
                userLessons={lessonsCompleted}
                nudged={friendNudged}
                giftSent={friendGiftSent}
                claimed={friendQuestClaimed}
                onNudge={handleNudgeFriend}
                onSendGift={handleSendGift}
                onClaim={handleClaimFriendQuest}
              />

              {/* Daily Quests + Claimable Chests */}
              <View
                style={[
                  styles.sectionCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    Daily Quests
                  </Text>
                  <Animated.View style={{ transform: [{ scale: chestScale }] }}>
                    <Ionicons name="gift" size={22} color="#FF9900" />
                  </Animated.View>
                </View>

                {quests.map((quest) => {
                  const pct = Math.min((quest.current / quest.target) * 100, 100);
                  const done = quest.current >= quest.target;
                  const claimed = claimedIds.includes(quest.id);

                  return (
                    <View
                      key={quest.id}
                      style={[
                        styles.questRow,
                        { borderBottomColor: colors.border },
                      ]}
                    >
                      <View
                        style={[
                          styles.questIconBox,
                          {
                            backgroundColor: done
                              ? "rgba(88, 204, 2, 0.16)"
                              : "rgba(255, 153, 0, 0.14)",
                          },
                        ]}
                      >
                        <Ionicons
                          name={done ? "checkmark-circle" : quest.icon}
                          size={22}
                          color={done ? "#58CC02" : "#FF9900"}
                        />
                      </View>

                      <View style={styles.questBody}>
                        <View style={styles.questTopLine}>
                          <Text style={[styles.questTitle, { color: colors.text }]}>
                            {quest.title}
                          </Text>
                          <Text style={[styles.questCount, { color: colors.textSecondary }]}>
                            {quest.current}/{quest.target}
                          </Text>
                        </View>

                        <View style={[styles.questTrack, { backgroundColor: colors.background }]}>
                          <View
                            style={[
                              styles.questFill,
                              {
                                width: `${pct}%`,
                                backgroundColor: done ? "#58CC02" : "#FF9900",
                              },
                            ]}
                          />
                        </View>

                        <View style={styles.questFooter}>
                          <Text style={[styles.rewardLabel, { color: colors.textSecondary }]}>
                            Reward: +{quest.rewardXP} XP • +{quest.rewardGems} 💎
                          </Text>
                          {done && !claimed ? (
                            <TouchableOpacity
                              style={styles.claimBtn}
                              onPress={() => handleClaimQuest(quest)}
                            >
                              <Text style={styles.claimBtnText}>CLAIM</Text>
                            </TouchableOpacity>
                          ) : claimed ? (
                            <Text style={styles.claimedText}>CLAIMED ✓</Text>
                          ) : null}
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>

              {/* AWS Cloud Adventure */}
              <View style={styles.adventureBox}>
                <AdventureCard
                  onStartAdventure={() =>
                    navigation.navigate("Adventure", { adventureId: "s3_adventure_1" })
                  }
                />
              </View>
            </>
          ) : (
            <>
              {/* Shop Header */}
              <View
                style={[
                  styles.shopBalanceCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View>
                  <Text style={[styles.shopBalanceLabel, { color: colors.textSecondary }]}>
                    Available Gems
                  </Text>
                  <Text style={[styles.shopBalanceValue, { color: "#1CB0F6" }]}>
                    💎 {gemsBalance} Gems
                  </Text>
                </View>
                <View style={styles.inventoryPills}>
                  <View style={[styles.invPill, { backgroundColor: colors.background }]}>
                    <Text style={[styles.invPillText, { color: colors.text }]}>
                      ❄️ {streakProtectors}/2
                    </Text>
                  </View>
                  <View style={[styles.invPill, { backgroundColor: colors.background }]}>
                    <Text style={[styles.invPillText, { color: colors.text }]}>
                      ⚡ {doubleXpCount}x
                    </Text>
                  </View>
                </View>
              </View>

              {/* Shop Item 1: Streak Freeze */}
              <View
                style={[
                  styles.shopItemCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View style={[styles.shopIconCircle, { backgroundColor: "rgba(28, 176, 246, 0.16)" }]}>
                  <Ionicons name="snow" size={26} color="#1CB0F6" />
                </View>
                <View style={styles.shopItemInfo}>
                  <Text style={[styles.shopItemTitle, { color: colors.text }]}>
                    Streak Freeze
                  </Text>
                  <Text style={[styles.shopItemDesc, { color: colors.textSecondary }]}>
                    Protects your daily AWS streak if you miss one day of practice.
                  </Text>
                  <Text style={[styles.shopOwnedText, { color: "#1CB0F6" }]}>
                    Equipped: {streakProtectors} / 2
                  </Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.buyBtn,
                    streakProtectors >= 2 && styles.buyBtnDisabled,
                  ]}
                  onPress={handleBuyStreakFreeze}
                >
                  <Text style={styles.buyBtnText}>
                    {streakProtectors >= 2 ? "MAX" : "200 💎"}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Shop Item 2: Double XP Boost */}
              <View
                style={[
                  styles.shopItemCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View style={[styles.shopIconCircle, { backgroundColor: "rgba(255, 153, 0, 0.16)" }]}>
                  <Ionicons name="flash" size={26} color="#FF9900" />
                </View>
                <View style={styles.shopItemInfo}>
                  <Text style={[styles.shopItemTitle, { color: colors.text }]}>
                    Double XP Booster
                  </Text>
                  <Text style={[styles.shopItemDesc, { color: colors.textSecondary }]}>
                    Earn 2x XP on your next completed AWS architecture lesson.
                  </Text>
                  <Text style={[styles.shopOwnedText, { color: "#FF9900" }]}>
                    Owned: {doubleXpCount}
                  </Text>
                </View>
                <TouchableOpacity style={styles.buyBtn} onPress={handleBuyDoubleXp}>
                  <Text style={styles.buyBtnText}>150 💎</Text>
                </TouchableOpacity>
              </View>

              {/* Shop Item 3: Heart Refill */}
              <View
                style={[
                  styles.shopItemCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View style={[styles.shopIconCircle, { backgroundColor: "rgba(255, 75, 75, 0.16)" }]}>
                  <Ionicons name="heart" size={26} color="#FF4B4B" />
                </View>
                <View style={styles.shopItemInfo}>
                  <Text style={[styles.shopItemTitle, { color: colors.text }]}>
                    Heart Refill
                  </Text>
                  <Text style={[styles.shopItemDesc, { color: colors.textSecondary }]}>
                    Restore all 5 hearts immediately so you can keep learning.
                  </Text>
                  <Text style={[styles.shopOwnedText, { color: "#FF4B4B" }]}>
                    Current: {hearts} / 5 ❤️
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.buyBtn, hearts >= 5 && styles.buyBtnDisabled]}
                  onPress={handleRefillHearts}
                >
                  <Text style={styles.buyBtnText}>
                    {hearts >= 5 ? "FULL" : "100 💎"}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default QuestsScreen;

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
  tabSwitcher: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    marginBottom: 14,
    gap: 6,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  tabBtnText: {
    fontSize: 14,
    fontWeight: "800",
  },
  feedbackBanner: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    gap: 8,
  },
  feedbackText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
  },
  monthlyCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    borderBottomWidth: 4,
    padding: 16,
    marginBottom: 16,
  },
  monthlyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  monthlyBadgePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FF9900",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    gap: 5,
  },
  monthlyBadgeText: {
    color: "#111A24",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  monthlyTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 4,
  },
  monthlySubtitle: {
    color: "#CBD5E1",
    fontSize: 13,
    marginBottom: 12,
  },
  monthlyProgressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  monthlyTrack: {
    flex: 1,
    height: 12,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.16)",
    overflow: "hidden",
  },
  monthlyFill: {
    height: "100%",
    backgroundColor: "#FF9900",
    borderRadius: 999,
  },
  monthlyCount: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  sectionCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  questRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  questIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  questBody: {
    flex: 1,
  },
  questTopLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  questTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  questCount: {
    fontSize: 12,
    fontWeight: "700",
  },
  questTrack: {
    height: 10,
    borderRadius: 999,
    overflow: "hidden",
    marginBottom: 8,
  },
  questFill: {
    height: "100%",
    borderRadius: 999,
  },
  questFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rewardLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  claimBtn: {
    backgroundColor: "#58CC02",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
    borderBottomWidth: 3,
    borderBottomColor: "#46A302",
  },
  claimBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
  },
  claimedText: {
    color: "#58CC02",
    fontSize: 12,
    fontWeight: "800",
  },
  adventureBox: {
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 4,
  },
  shopBalanceCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
    marginBottom: 14,
  },
  shopBalanceLabel: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 2,
  },
  shopBalanceValue: {
    fontSize: 22,
    fontWeight: "900",
  },
  inventoryPills: {
    flexDirection: "row",
    gap: 8,
  },
  invPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  invPillText: {
    fontSize: 13,
    fontWeight: "800",
  },
  shopItemCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 14,
    marginBottom: 12,
    gap: 12,
  },
  shopIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  shopItemInfo: {
    flex: 1,
  },
  shopItemTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 2,
  },
  shopItemDesc: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 4,
  },
  shopOwnedText: {
    fontSize: 12,
    fontWeight: "800",
  },
  buyBtn: {
    backgroundColor: "#FF9900",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderBottomWidth: 3,
    borderBottomColor: "#CC7A00",
    minWidth: 78,
    alignItems: "center",
  },
  buyBtnDisabled: {
    backgroundColor: "#64748B",
    borderBottomColor: "#475569",
  },
  buyBtnText: {
    color: "#111A24",
    fontSize: 13,
    fontWeight: "900",
  },
});
