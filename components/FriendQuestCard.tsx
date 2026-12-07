import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";

export interface FriendQuestCardProps {
  partnerName?: string;
  partnerAvatar?: string;
  partnerLessons?: number;
  userLessons: number;
  targetLessons?: number;
  rewardGems?: number;
  daysLeft?: number;
  nudged?: boolean;
  giftSent?: boolean;
  claimed?: boolean;
  onNudge: () => void;
  onSendGift?: () => void;
  onClaim: () => void;
}

const FriendQuestCard: React.FC<FriendQuestCardProps> = ({
  partnerName = "Alex Rivera",
  partnerAvatar = "🦊",
  partnerLessons = 5,
  userLessons,
  targetLessons = 10,
  rewardGems = 50,
  daysLeft = 4,
  nudged = false,
  giftSent = false,
  claimed = false,
  onNudge,
  onSendGift,
  onClaim,
}) => {
  const { colors, theme } = useTheme();
  const isDark = theme === "dark";

  const combined = Math.min(targetLessons, partnerLessons + userLessons);
  const pct = Math.min((combined / targetLessons) * 100, 100);
  const completed = combined >= targetLessons;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: completed ? "#58CC02" : "#1CB0F6",
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.badge}>
          <Ionicons name="people" size={13} color="#FFFFFF" />
          <Text style={styles.badgeText}>FRIEND QUEST</Text>
        </View>
        <Text style={[styles.timerText, { color: colors.textSecondary }]}>
          ⏱ {daysLeft}d left
        </Text>
      </View>

      <Text style={[styles.title, { color: colors.text }]}>
        Complete {targetLessons} AWS lessons together
      </Text>

      <View style={styles.squadRow}>
        <View style={[styles.memberPill, { backgroundColor: isDark ? "#0D1B2A" : "#F3F6FA" }]}>
          <Text style={styles.avatar}>☁️</Text>
          <View>
            <Text style={[styles.memberName, { color: colors.text }]}>You</Text>
            <Text style={[styles.memberCount, { color: "#FF9900" }]}>
              {userLessons} done
            </Text>
          </View>
        </View>

        <View style={[styles.memberPill, { backgroundColor: isDark ? "#0D1B2A" : "#F3F6FA" }]}>
          <Text style={styles.avatar}>{partnerAvatar}</Text>
          <View>
            <Text style={[styles.memberName, { color: colors.text }]} numberOfLines={1}>
              {partnerName}
            </Text>
            <Text style={[styles.memberCount, { color: "#1CB0F6" }]}>
              {partnerLessons} done
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.progressRow}>
        <View style={[styles.track, { backgroundColor: colors.background }]}>
          <View
            style={[
              styles.fill,
              {
                width: `${Math.max(6, pct)}%`,
                backgroundColor: completed ? "#58CC02" : "#1CB0F6",
              },
            ]}
          />
        </View>
        <Text style={[styles.progressLabel, { color: colors.text }]}>
          {combined}/{targetLessons}
        </Text>
      </View>

      <View style={styles.footerRow}>
        <Text style={[styles.rewardText, { color: colors.textSecondary }]}>
          Reward: +{rewardGems} 💎 & ⚡ 2x XP
        </Text>

        {completed && !claimed ? (
          <TouchableOpacity style={styles.claimBtn} onPress={onClaim}>
            <Text style={styles.claimBtnText}>CLAIM REWARD</Text>
          </TouchableOpacity>
        ) : claimed ? (
          <Text style={styles.claimedText}>CLAIMED ✓</Text>
        ) : (
          <View style={styles.actionsRow}>
            {onSendGift && (
              <TouchableOpacity
                style={[
                  styles.giftBtn,
                  giftSent && { opacity: 0.65, borderColor: colors.border },
                ]}
                onPress={onSendGift}
                disabled={giftSent}
              >
                <Text style={[styles.giftBtnText, giftSent && { color: colors.textSecondary }]}>
                  {giftSent ? "Gifted ✓" : "🎁 Gift 💎20"}
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[
                styles.nudgeBtn,
                nudged && { opacity: 0.65, borderColor: colors.border },
              ]}
              onPress={onNudge}
              disabled={nudged}
            >
              <Text style={[styles.nudgeBtnText, nudged && { color: colors.textSecondary }]}>
                {nudged ? "Nudged ✓" : "Nudge Partner"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

export default FriendQuestCard;

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 2,
    padding: 16,
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#1CB0F6",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.4,
  },
  timerText: {
    fontSize: 12,
    fontWeight: "700",
  },
  title: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 12,
  },
  squadRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  memberPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 12,
  },
  avatar: {
    fontSize: 20,
  },
  memberName: {
    fontSize: 13,
    fontWeight: "700",
  },
  memberCount: {
    fontSize: 12,
    fontWeight: "800",
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  track: {
    flex: 1,
    height: 11,
    borderRadius: 999,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 999,
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: "800",
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  rewardText: {
    fontSize: 12,
    fontWeight: "700",
  },
  nudgeBtn: {
    borderWidth: 1.5,
    borderColor: "#1CB0F6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  nudgeBtnText: {
    color: "#1CB0F6",
    fontSize: 12,
    fontWeight: "800",
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  giftBtn: {
    borderWidth: 1.5,
    borderColor: "#CE82FF",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  giftBtnText: {
    color: "#CE82FF",
    fontSize: 12,
    fontWeight: "800",
  },
  claimBtn: {
    backgroundColor: "#58CC02",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
  },
  claimBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
  },
  claimedText: {
    color: "#58CC02",
    fontSize: 12,
    fontWeight: "900",
  },
});
