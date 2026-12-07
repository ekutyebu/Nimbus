import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import FontAwesome5 from "react-native-vector-icons/FontAwesome5";
import { useTheme } from "../contexts/ThemeContext";
import HeartsDisplay from "./HeartsDisplay";
import StreakCalendarModal from "./StreakCalendarModal";
import { formatCountdown, MAX_HEARTS } from "../utils/heartRegen";
import { computeAwsMasteryScore } from "../utils/masteryScore";

interface TopResourceBarProps {
  pathEmoji: string;
  pathLabel: string;
  masteryScore?: number;
  streakDays: number;
  streakFreezes?: number;
  xp: number;
  gems?: number;
  hearts: number;
  nextHeartInSeconds?: number;
  unreadCount?: number;
  compactHome?: boolean;
  avatarText?: string;
  onPressAvatar?: () => void;
  onPressPath: () => void;
  onPressNotifications?: () => void;
  onOpenShop?: () => void;
}

const TopResourceBar: React.FC<TopResourceBarProps> = ({
  pathEmoji,
  pathLabel,
  masteryScore,
  streakDays,
  streakFreezes = 0,
  xp,
  gems,
  hearts,
  nextHeartInSeconds = 0,
  compactHome = false,
  avatarText = "N",
  onPressAvatar,
  onPressPath,
  onOpenShop,
}) => {
  const { colors } = useTheme();
  const [streakModalVisible, setStreakModalVisible] = useState(false);
  const resolvedScore = masteryScore ?? computeAwsMasteryScore(xp);

  if (compactHome) {
    return (
      <View style={styles.resourceRow}>
        {/* Left: User Avatar Circle */}
        <TouchableOpacity
          onPress={onPressAvatar}
          style={styles.avatarRing}
          accessibilityLabel="Open Profile"
        >
          <View style={styles.avatarInner}>
            <Text style={styles.avatarText}>{avatarText}</Text>
          </View>
        </TouchableOpacity>

        {/* Course Flag/Path Icon + Mastery Score */}
        <TouchableOpacity
          onPress={onPressPath}
          style={styles.compactPathBtn}
          accessibilityLabel={`${pathLabel}, AWS Mastery Score ${resolvedScore}`}
        >
          <View style={styles.flagBadge}>
            <Text style={styles.pathEmoji}>{pathEmoji}</Text>
          </View>
          <Text style={[styles.compactScoreVal, { color: colors.text }]}>
            {resolvedScore.toFixed(1)}
          </Text>
        </TouchableOpacity>

        {/* Streak Flame + Count */}
        <TouchableOpacity
          style={styles.resourceItem}
          onPress={() => setStreakModalVisible(true)}
          accessibilityLabel="Open Streak Calendar"
        >
          <FontAwesome5 name="fire" size={18} color="#FF4B4B" />
          <Text style={[styles.compactStatVal, { color: "#FF4B4B" }]}>
            {streakDays}
          </Text>
        </TouchableOpacity>

        {/* Hearts / Energy */}
        <View style={styles.resourceItem}>
          <HeartsDisplay hearts={hearts} />
          {hearts < MAX_HEARTS && nextHeartInSeconds > 0 && (
            <View style={styles.regenPill}>
              <Text style={styles.regenText}>{formatCountdown(nextHeartInSeconds)}</Text>
            </View>
          )}
        </View>

        <StreakCalendarModal
          visible={streakModalVisible}
          streakDays={streakDays}
          streakFreezes={streakFreezes}
          onClose={() => setStreakModalVisible(false)}
          onOpenShop={onOpenShop}
        />
      </View>
    );
  }

  return (
    <View style={styles.resourceRow}>
      <TouchableOpacity
        onPress={onPressPath}
        style={[
          styles.pathPill,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
        accessibilityLabel={`${pathLabel}, AWS Mastery Score ${resolvedScore}`}
      >
        <Text style={styles.pathEmoji}>{pathEmoji}</Text>
        <Text style={[styles.pathLabel, { color: colors.text }]} numberOfLines={1}>
          {pathLabel}
        </Text>
        <View style={styles.scoreBadge}>
          <Text style={styles.scoreBadgeText}>{resolvedScore}</Text>
        </View>
        <Ionicons name="chevron-down" size={14} color={colors.textSecondary} />
      </TouchableOpacity>

      <View style={styles.statsGroup}>
        <TouchableOpacity
          style={styles.resourceItem}
          onPress={() => setStreakModalVisible(true)}
          accessibilityLabel="Open Streak Calendar"
        >
          <FontAwesome5 name="fire" size={16} color="#FF9900" />
          <Text style={[styles.resourceVal, { color: "#FF9900" }]}>
            {streakDays}
          </Text>
        </TouchableOpacity>
        <View style={styles.resourceItem}>
          <Ionicons name="flash" size={18} color="#FFC800" />
          <Text style={[styles.resourceVal, { color: "#FFC800" }]}>{xp}</Text>
        </View>
        {gems !== undefined && (
          <View style={styles.resourceItem}>
            <Ionicons name="diamond" size={16} color="#1CB0F6" />
            <Text style={[styles.resourceVal, { color: "#1CB0F6" }]}>{gems}</Text>
          </View>
        )}
        <HeartsDisplay hearts={hearts} />
        {hearts < MAX_HEARTS && nextHeartInSeconds > 0 && (
          <View style={styles.regenPill}>
            <Text style={styles.regenText}>{formatCountdown(nextHeartInSeconds)}</Text>
          </View>
        )}
      </View>

      <StreakCalendarModal
        visible={streakModalVisible}
        streakDays={streakDays}
        streakFreezes={streakFreezes}
        onClose={() => setStreakModalVisible(false)}
        onOpenShop={onOpenShop}
      />
    </View>
  );
};

export default TopResourceBar;

const styles = StyleSheet.create({
  resourceRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  avatarRing: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FFC800",
    padding: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInner: {
    width: "100%",
    height: "100%",
    borderRadius: 17,
    backgroundColor: "#1CB0F6",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "900",
  },
  compactPathBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  flagBadge: {
    width: 30,
    height: 22,
    borderRadius: 6,
    backgroundColor: "rgba(28, 176, 246, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(28, 176, 246, 0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  compactScoreVal: {
    fontSize: 16,
    fontWeight: "800",
  },
  compactStatVal: {
    fontSize: 16,
    fontWeight: "800",
  },
  pathPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    maxWidth: 175,
  },
  pathEmoji: { fontSize: 15 },
  pathLabel: { fontSize: 12, fontWeight: "800", flexShrink: 1 },
  scoreBadge: {
    backgroundColor: "rgba(28, 176, 246, 0.16)",
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  scoreBadgeText: {
    color: "#1CB0F6",
    fontSize: 11,
    fontWeight: "900",
  },
  statsGroup: { flexDirection: "row", alignItems: "center", gap: 10 },
  resourceItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  resourceVal: { fontSize: 14, fontWeight: "800" },
  regenPill: {
    backgroundColor: "rgba(255, 75, 75, 0.14)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  regenText: {
    color: "#FF4B4B",
    fontSize: 11,
    fontWeight: "800",
  },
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
});
