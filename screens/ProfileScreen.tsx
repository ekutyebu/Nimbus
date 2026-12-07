import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Modal,
  FlatList,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import { useUser } from "../contexts/UserContext";
import { useTheme } from "../contexts/ThemeContext";
import { useSocial } from "../contexts/SocialContext";
import { getJobRoleById } from "../data/jobRoles";
import TopResourceBar from "../components/TopResourceBar";
import { computeAchievementProgress } from "../utils/achievementTiers";
import * as ImagePicker from "expo-image-picker";
import type { ImageSourcePropType } from "react-native";

const avatarMap: Record<string, ImageSourcePropType> = {
  avatar1: require("../assets/avatars/avatar1.png"),
  avatar2: require("../assets/avatars/avatar2.png"),
  avatar3: require("../assets/avatars/avatar3.png"),
  avatar4: require("../assets/avatars/avatar4.png"),
  avatar5: require("../assets/avatars/avatar5.png"),
  avatar6: require("../assets/avatars/avatar6.png"),
};

const getAvatarSource = (avatarUrl?: string): ImageSourcePropType => {
  if (!avatarUrl) return avatarMap.avatar1;
  if (avatarUrl.startsWith("avatar") && avatarMap[avatarUrl]) return avatarMap[avatarUrl];
  if (avatarUrl.startsWith("file://") || avatarUrl.startsWith("/")) return { uri: avatarUrl };
  return avatarMap.avatar1;
};

const FRIEND_SUGGESTIONS = [
  { userId: "sug_1", name: "Ada Cloud", role: "Solutions Architect", xp: 1450, streakDays: 12, img: 12 },
  { userId: "sug_2", name: "DevOps Dan", role: "DevOps Engineer", xp: 980, streakDays: 7, img: 24 },
  { userId: "sug_3", name: "Serverless Sara", role: "Cloud Developer", xp: 2100, streakDays: 19, img: 32 },
];

const WEEK_DAYS = ["M", "T", "W", "T", "F", "S", "S"];

const ProfileScreen: React.FC = () => {
  const { user, loading, clearUser, updateUser } = useUser();
  const { theme, colors } = useTheme();
  const { socialData, friends } = useSocial();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const isDark = theme === "dark";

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

  const xpForNextLevel = Math.floor(100 * Math.pow(user.level, 1.5));
  const currentLevelXP = user.level > 1 ? Math.floor(100 * Math.pow(user.level - 1, 1.5)) : 0;
  const xpInCurrentLevel = user.xp - currentLevelXP;
  const xpNeededForLevel = Math.max(1, xpForNextLevel - currentLevelXP);
  const progressPercent = Math.min(100, Math.max(0, (xpInCurrentLevel / xpNeededForLevel) * 100));

  const roleObj = user.selectedRole ? getJobRoleById(user.selectedRole) : undefined;
  const activePathLabel =
    user.mode === "role" && user.selectedRole
      ? roleObj?.displayName || user.selectedRole.replace(/_/g, " ")
      : user.mode === "service" && user.selectedService
      ? `AWS ${user.selectedService.toUpperCase()}`
      : "Choose AWS Path";

  const activeDaysThisWeek = Math.min(7, user.streakDays);

  const handleLogout = async () => {
    await clearUser();
    navigation.reset({ index: 0, routes: [{ name: "Login" as never }] });
  };

  const handleTakePhoto = async () => {
    setShowActionSheet(false);
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") return;
    const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    if (!result.canceled) updateUser({ avatarUrl: result.assets[0].uri });
  };

  const handleChooseFromGallery = async () => {
    setShowActionSheet(false);
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") return;
    const result = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    if (!result.canceled) updateUser({ avatarUrl: result.assets[0].uri });
  };

  const handleChooseBuiltInAvatar = () => {
    setShowActionSheet(false);
    setShowAvatarModal(true);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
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

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* Duolingo-style Avatar Hero Banner */}
          <View
            style={[
              styles.heroBanner,
              {
                backgroundColor: isDark ? "#1B263B" : "#232F3E",
                borderColor: "#FF9900",
              },
            ]}
          >
            <View style={styles.header}>
              <Text style={styles.headerTitle}>Profile</Text>
              <View style={styles.headerActions}>
                <TouchableOpacity
                  style={styles.headerIconBtn}
                  onPress={() => navigation.navigate("Settings")}
                >
                  <Ionicons name="settings-outline" size={22} color="#FFFFFF" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.headerIconBtn} onPress={handleLogout}>
                  <Ionicons name="log-out-outline" size={22} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.profileSection}>
              <View style={styles.avatarWrapper}>
                <Image source={getAvatarSource(user.avatarUrl)} style={styles.avatar} />
                <TouchableOpacity
                  style={[styles.editIcon, { backgroundColor: colors.card }]}
                  onPress={() => setShowActionSheet(true)}
                >
                  <Ionicons name="pencil" size={14} color={colors.text} />
                </TouchableOpacity>
              </View>

              <Text style={styles.name}>{user.name}</Text>
              <Text style={styles.subtitle}>
                Level {user.level} -{" "}
                {user.mode === "role"
                  ? user.selectedRole?.replace("_", " ")
                  : user.selectedService?.toUpperCase()}
              </Text>

              {/* AWS Role / Cert Showcase Pill */}
              <View style={styles.certPill}>
                <Ionicons name="cloud-done" size={14} color="#111A24" />
                <Text style={styles.certPillText}>{activePathLabel} Track</Text>
              </View>
            </View>
          </View>

          {/* Stats Grid */}
          <View style={styles.statsRow}>
            {[
              { icon: "star-outline", value: user.xp.toLocaleString(), label: "Total XP" },
              { icon: "flame-outline", value: `${user.streakDays} days`, label: "Streak" },
              { icon: "shield-outline", value: String(user.badges.length), label: "Badges" },
              { icon: "people-outline", value: String(socialData?.followers.length ?? 0), label: "Followers" },
              { icon: "person-add-outline", value: String(socialData?.following.length ?? 0), label: "Following" },
            ].map((stat) => (
              <View
                key={stat.label}
                style={[
                  styles.statBox,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Ionicons name={stat.icon as any} size={20} color={colors.accent} />
                <Text style={[styles.statValue, { color: colors.text }]}>{stat.value}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{stat.label}</Text>
              </View>
            ))}
          </View>

          {/* 7-Day Streak Calendar */}
          <View
            style={[
              styles.cardBlock,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.cardHeaderRow}>
              <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>
                Weekly Streak Calendar
              </Text>
              <Text style={{ color: "#FF9900", fontWeight: "800", fontSize: 13 }}>
                🔥 {user.streakDays}d
              </Text>
            </View>
            <View style={styles.calendarRow}>
              {WEEK_DAYS.map((day, idx) => {
                const active = idx < activeDaysThisWeek;
                return (
                  <View key={`${day}-${idx}`} style={styles.dayCol}>
                    <View
                      style={[
                        styles.dayCircle,
                        {
                          backgroundColor: active ? "#FF9900" : colors.background,
                          borderColor: active ? "#CC7A00" : colors.border,
                        },
                      ]}
                    >
                      <Ionicons
                        name={active ? "flame" : "ellipse-outline"}
                        size={16}
                        color={active ? "#111A24" : colors.textSecondary}
                      />
                    </View>
                    <Text style={[styles.dayLabel, { color: colors.textSecondary }]}>{day}</Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Next Level Progress */}
          <View
            style={[
              styles.cardBlock,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.nextLevelLabel, { color: colors.text }]}>Next Level</Text>
            <View style={[styles.progressBarBackground, { backgroundColor: colors.background }]}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${progressPercent}%`, backgroundColor: colors.accent },
                ]}
              />
            </View>
            <Text style={[styles.progressText, { color: colors.textSecondary }]}>
              {xpInCurrentLevel} / {xpNeededForLevel} XP
            </Text>
          </View>

          {/* Boosters */}
          <View style={styles.boostersSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Boosters</Text>
            <View style={styles.boosterRow}>
              <View
                style={[
                  styles.boosterCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Ionicons name="flash" size={24} color="#FFB703" />
                <Text style={[styles.boosterValue, { color: colors.text }]}>{user.boosters.doubleXp}</Text>
                <Text style={[styles.boosterLabel, { color: colors.textSecondary }]}>Double XP</Text>
              </View>
              <View
                style={[
                  styles.boosterCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Ionicons name="shield-checkmark" size={24} color="#00C851" />
                <Text style={[styles.boosterValue, { color: colors.text }]}>{user.boosters.streakProtectors}</Text>
                <Text style={[styles.boosterLabel, { color: colors.textSecondary }]}>Streak Shields</Text>
              </View>
            </View>
          </View>

          {/* Friends */}
          <View style={styles.friendsSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Friends</Text>
            {friends.length === 0 ? (
              <Text style={[styles.emptyFriendsText, { color: colors.textSecondary }]}>
                No friends yet. Follow users and get followed back to see friends here.
              </Text>
            ) : (
              friends.map((friendId) => (
                <View
                  key={friendId}
                  style={[
                    styles.friendRow,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Image source={{ uri: `https://i.pravatar.cc/150?u=${friendId}` }} style={styles.friendAvatar} />
                  <Text style={[styles.friendName, { color: colors.text }]}>{friendId}</Text>
                </View>
              ))
            )}
          </View>

          {/* Friend Suggestions */}
          <View style={styles.friendsSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Suggested AWS Study Partners
            </Text>
            <View style={styles.suggestionsRow}>
              {FRIEND_SUGGESTIONS.map((s) => (
                <TouchableOpacity
                  key={s.userId}
                  style={[
                    styles.suggestionCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                  onPress={() =>
                    navigation.navigate("UserProfile", {
                      userId: s.userId,
                      name: s.name,
                      avatarUrl: `https://i.pravatar.cc/150?img=${s.img}`,
                      level: 5,
                      xp: s.xp,
                      streakDays: s.streakDays,
                      badgesCount: 3,
                    })
                  }
                >
                  <Image
                    source={{ uri: `https://i.pravatar.cc/150?img=${s.img}` }}
                    style={styles.suggestionAvatar}
                  />
                  <Text numberOfLines={1} style={[styles.suggestionName, { color: colors.text }]}>
                    {s.name}
                  </Text>
                  <Text numberOfLines={1} style={[styles.suggestionRole, { color: colors.textSecondary }]}>
                    {s.role}
                  </Text>
                  <View style={styles.suggestionBtn}>
                    <Text style={styles.suggestionBtnText}>VIEW</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Friend Streaks (+ Slots) */}
          <View style={styles.friendsSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Friend Streaks
            </Text>
            <View style={styles.friendStreakRow}>
              {[0, 1, 2, 3, 4].map((slotIdx) => {
                const friendId = friends[slotIdx];
                return friendId ? (
                  <View
                    key={`fs_${friendId}`}
                    style={[styles.friendStreakSlot, { borderColor: "#FF9900" }]}
                  >
                    <Image
                      source={{ uri: `https://i.pravatar.cc/150?u=${friendId}` }}
                      style={styles.friendStreakAvatar}
                    />
                  </View>
                ) : (
                  <TouchableOpacity
                    key={`fs_empty_${slotIdx}`}
                    onPress={() => navigation.navigate("MainApp", { screen: "Leagues" } as any)}
                    style={[
                      styles.friendStreakSlot,
                      {
                        borderColor: colors.border,
                        borderStyle: "dashed",
                        backgroundColor: colors.card,
                      },
                    ]}
                    accessibilityLabel="Add Friend Streak"
                  >
                    <Ionicons name="add" size={22} color={colors.textSecondary} />
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Tiered Achievements Horizontal Preview */}
          <View style={styles.friendsSection}>
            <View style={styles.cardHeaderRow}>
              <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>
                Tiered Achievements
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate("Badges")}>
                <Text style={{ color: "#1CB0F6", fontWeight: "800", fontSize: 12 }}>
                  VIEW ALL
                </Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.achPreviewRow}
            >
              {computeAchievementProgress({
                streakDays: user.streakDays,
                xp: user.xp,
                lessonsCompleted: user.adventuresCompleted?.length ?? 0,
                gems: user.gems ?? 500,
                level: user.level,
              }).map((ach) => (
                <TouchableOpacity
                  key={ach.id}
                  onPress={() => navigation.navigate("Badges")}
                  style={[
                    styles.achPreviewCard,
                    { backgroundColor: colors.card, borderColor: ach.tierColor },
                  ]}
                >
                  <Text style={styles.achPreviewIcon}>{ach.icon}</Text>
                  <Text style={[styles.achPreviewTitle, { color: colors.text }]} numberOfLines={1}>
                    {ach.title}
                  </Text>
                  <Text style={[styles.achPreviewTier, { color: ach.tierColor }]}>
                    {ach.tierName.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Profile Menu Options */}
          <TouchableOpacity
            style={[
              styles.option,
              { backgroundColor: colors.card, borderColor: colors.border, opacity: user.badges.length > 0 ? 1 : 0.5 },
            ]}
            onPress={user.badges.length > 0 ? () => navigation.navigate("Badges") : undefined}
            activeOpacity={user.badges.length > 0 ? 0.7 : 1}
            disabled={user.badges.length === 0}
          >
            <Ionicons name="trophy-outline" size={20} color={colors.text} />
            <Text style={[styles.optionText, { color: colors.text }]}>Achievements</Text>
            <Ionicons name="chevron-forward-outline" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.option, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => navigation.navigate("Settings")}
          >
            <Ionicons name="settings-outline" size={20} color={colors.text} />
            <Text style={[styles.optionText, { color: colors.text }]}>Settings & Preferences</Text>
            <Ionicons name="chevron-forward-outline" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
          <View style={[styles.option, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="help-circle-outline" size={20} color={colors.text} />
            <Text style={[styles.optionText, { color: colors.text }]}>Help & Support</Text>
            <Ionicons name="chevron-forward-outline" size={20} color={colors.textSecondary} />
          </View>
          <View style={[styles.option, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="person-add-outline" size={20} color={colors.text} />
            <Text style={[styles.optionText, { color: colors.text }]}>Invite Friends</Text>
            <Ionicons name="chevron-forward-outline" size={20} color={colors.textSecondary} />
          </View>

          <View style={{ height: 40 }} />
        </View>
      </ScrollView>

      {/* Action Sheet Modal */}
      <Modal visible={showActionSheet} transparent animationType="slide" onRequestClose={() => setShowActionSheet(false)}>
        <TouchableOpacity style={styles.actionSheetOverlay} activeOpacity={1} onPress={() => setShowActionSheet(false)}>
          <View style={[styles.actionSheetContainer, { backgroundColor: colors.card }]}>
            <TouchableOpacity style={[styles.actionSheetOption, { borderBottomColor: colors.border }]} onPress={handleTakePhoto}>
              <Ionicons name="camera-outline" size={22} color={colors.text} />
              <Text style={[styles.actionSheetOptionText, { color: colors.text }]}>Take a Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionSheetOption, { borderBottomColor: colors.border }]} onPress={handleChooseFromGallery}>
              <Ionicons name="images-outline" size={22} color={colors.text} />
              <Text style={[styles.actionSheetOptionText, { color: colors.text }]}>Choose from Camera Roll</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionSheetOption, { borderBottomColor: colors.border }]} onPress={handleChooseBuiltInAvatar}>
              <Ionicons name="happy-outline" size={22} color={colors.text} />
              <Text style={[styles.actionSheetOptionText, { color: colors.text }]}>Choose Built-in Avatar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionSheetOption, styles.actionSheetCancel]} onPress={() => setShowActionSheet(false)}>
              <Text style={[styles.actionSheetCancelText, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Built-in Avatar Selection Modal */}
      <Modal visible={showAvatarModal} transparent animationType="fade" onRequestClose={() => setShowAvatarModal(false)}>
        <View style={styles.avatarModalOverlay}>
          <View style={[styles.avatarModalContainer, { backgroundColor: colors.card }]}>
            <Text style={[styles.avatarModalTitle, { color: colors.text }]}>Choose an Avatar</Text>
            <FlatList
              data={Object.keys(avatarMap) as (keyof typeof avatarMap)[]}
              numColumns={3}
              keyExtractor={(item) => item}
              columnWrapperStyle={styles.avatarGridRow}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.avatarGridItem} onPress={() => { updateUser({ avatarUrl: item }); setShowAvatarModal(false); }}>
                  <Image source={avatarMap[item]} style={styles.avatarGridImage} />
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={styles.avatarModalCloseButton} onPress={() => setShowAvatarModal(false)}>
              <Text style={[styles.avatarModalCloseText, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  topBar: {
    borderBottomWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  scrollContent: {
    padding: 16,
    alignItems: "center",
  },
  container: {
    width: "100%",
    maxWidth: 820,
  },
  heroBanner: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderBottomWidth: 4,
    padding: 16,
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
  },
  headerActions: {
    flexDirection: "row",
    gap: 10,
  },
  headerIconBtn: {
    padding: 6,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  profileSection: {
    alignItems: "center",
  },
  avatarWrapper: {
    position: "relative",
    marginBottom: 10,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: "#FF9900",
  },
  editIcon: {
    position: "absolute",
    bottom: 2,
    right: 2,
    borderRadius: 12,
    padding: 6,
  },
  name: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "900",
  },
  subtitle: {
    color: "#CBD5E1",
    fontSize: 13,
    textTransform: "capitalize",
    marginTop: 2,
  },
  certPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FF9900",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    marginTop: 10,
    gap: 6,
  },
  certPillText: {
    color: "#111A24",
    fontSize: 12,
    fontWeight: "800",
  },
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 8,
  },
  statBox: {
    minWidth: "30%",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    borderBottomWidth: 3,
    paddingVertical: 14,
    flexGrow: 1,
  },
  statValue: {
    fontWeight: "800",
    fontSize: 16,
    marginTop: 6,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  cardBlock: {
    borderRadius: 16,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
    marginBottom: 16,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  calendarRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dayCol: {
    alignItems: "center",
    gap: 6,
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  dayLabel: {
    fontSize: 11,
    fontWeight: "800",
  },
  nextLevelLabel: {
    fontWeight: "800",
    fontSize: 15,
    marginBottom: 8,
  },
  progressBarBackground: {
    height: 10,
    borderRadius: 10,
    overflow: "hidden",
  },
  progressBarFill: {
    height: 10,
    borderRadius: 10,
  },
  progressText: {
    fontSize: 13,
    marginTop: 6,
    textAlign: "right",
    fontWeight: "700",
  },
  boostersSection: {
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
  },
  boosterRow: {
    flexDirection: "row",
    gap: 12,
  },
  boosterCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
    alignItems: "center",
  },
  boosterValue: {
    fontSize: 24,
    fontWeight: "800",
    marginTop: 8,
  },
  boosterLabel: {
    fontSize: 12,
    marginTop: 4,
    textAlign: "center",
    fontWeight: "600",
  },
  friendsSection: {
    marginBottom: 18,
  },
  emptyFriendsText: {
    fontSize: 14,
    textAlign: "center",
    paddingVertical: 14,
  },
  friendRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
  },
  friendAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  friendName: {
    fontSize: 16,
    fontWeight: "600",
  },
  suggestionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  suggestionCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 12,
    alignItems: "center",
  },
  suggestionAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginBottom: 8,
  },
  suggestionName: {
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 2,
  },
  suggestionRole: {
    fontSize: 11,
    marginBottom: 8,
  },
  suggestionBtn: {
    backgroundColor: "#1CB0F6",
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 8,
    borderBottomWidth: 2,
    borderBottomColor: "#1487BF",
  },
  suggestionBtnText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "900",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 14,
    marginBottom: 10,
  },
  optionText: {
    fontSize: 15,
    fontWeight: "700",
    flex: 1,
    marginLeft: 12,
  },
  actionSheetOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  actionSheetContainer: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 12,
    paddingBottom: 32,
    paddingHorizontal: 16,
  },
  actionSheetOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  actionSheetOptionText: {
    fontSize: 16,
    marginLeft: 12,
  },
  actionSheetCancel: {
    justifyContent: "center",
    borderBottomWidth: 0,
    marginTop: 8,
  },
  actionSheetCancelText: {
    fontSize: 16,
    textAlign: "center",
    width: "100%",
  },
  avatarModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarModalContainer: {
    borderRadius: 16,
    padding: 20,
    width: "85%",
    maxWidth: 420,
  },
  avatarModalTitle: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 16,
  },
  avatarGridRow: {
    justifyContent: "space-around",
    marginBottom: 12,
  },
  avatarGridItem: {
    borderRadius: 40,
    padding: 4,
  },
  avatarGridImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  avatarModalCloseButton: {
    marginTop: 8,
    paddingVertical: 12,
    alignItems: "center",
  },
  avatarModalCloseText: {
    fontSize: 16,
  },
  friendStreakRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  friendStreakSlot: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  friendStreakAvatar: {
    width: "100%",
    height: "100%",
  },
  achPreviewRow: {
    gap: 10,
    paddingTop: 10,
  },
  achPreviewCard: {
    width: 112,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 12,
    alignItems: "center",
    gap: 4,
  },
  achPreviewIcon: {
    fontSize: 24,
  },
  achPreviewTitle: {
    fontSize: 12,
    fontWeight: "800",
  },
  achPreviewTier: {
    fontSize: 10,
    fontWeight: "900",
  },
});
