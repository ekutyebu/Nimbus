import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useUser } from "../contexts/UserContext";
import { useTheme } from "../contexts/ThemeContext";
import { getJobRoleById } from "../data/jobRoles";
import TopResourceBar from "../components/TopResourceBar";

type FeedItem = {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  timeAgo: string;
  headline: string;
  detail: string;
  badgeEmoji: string;
  accentColor: string;
  cheers: number;
};

const INITIAL_FEED: FeedItem[] = [
  {
    id: "feed_1",
    userId: "sug_1",
    name: "Ada Cloud",
    avatar: "https://i.pravatar.cc/150?img=12",
    timeAgo: "2h ago",
    headline: "Hit a 14-day AWS Streak!",
    detail: "Completed IAM Policies & STS AssumeRole without losing a heart.",
    badgeEmoji: "🔥",
    accentColor: "#FF9900",
    cheers: 18,
  },
  {
    id: "feed_2",
    userId: "sug_2",
    name: "DevOps Dan",
    avatar: "https://i.pravatar.cc/150?img=24",
    timeAgo: "5h ago",
    headline: "Promoted to Gold League!",
    detail: "Earned 320 XP in Serverless & AWS Lambda triggers this week.",
    badgeEmoji: "🥇",
    accentColor: "#FFD700",
    cheers: 24,
  },
  {
    id: "feed_3",
    userId: "sug_3",
    name: "Serverless Sara",
    avatar: "https://i.pravatar.cc/150?img=32",
    timeAgo: "1d ago",
    headline: "Verified S3 Bucket in LocalStack Sandbox",
    detail: "Finished the S3 Static Hosting & Bucket Policy Cloud Adventure.",
    badgeEmoji: "☁️",
    accentColor: "#1CB0F6",
    cheers: 31,
  },
  {
    id: "feed_4",
    userId: "sug_4",
    name: "Kube Kevin",
    avatar: "https://i.pravatar.cc/150?img=45",
    timeAgo: "2d ago",
    headline: "Unlocked Solutions Architect Badge",
    detail: "Passed the VPC Subnets, NAT Gateway & Route Tables module.",
    badgeEmoji: "🛡️",
    accentColor: "#58CC02",
    cheers: 15,
  },
];

const FeedScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user } = useUser();
  const { theme, colors } = useTheme();
  const isDark = theme === "dark";

  const [cheeredIds, setCheeredIds] = useState<string[]>([]);

  const roleObj = user?.selectedRole ? getJobRoleById(user.selectedRole) : undefined;
  const activePathLabel =
    user?.mode === "role" && user?.selectedRole
      ? roleObj?.displayName || user.selectedRole.replace(/_/g, " ")
      : user?.mode === "service" && user?.selectedService
      ? `AWS ${user.selectedService.toUpperCase()}`
      : "Choose AWS Path";

  const toggleCheer = (id: string) => {
    setCheeredIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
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
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.title, { color: colors.text }]}>Feed</Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Celebrate AWS milestones with your study partners.
              </Text>
            </View>
            <View style={[styles.livePill, { backgroundColor: "rgba(255, 153, 0, 0.14)" }]}>
              <Ionicons name="notifications" size={16} color="#FF9900" />
              <Text style={styles.livePillText}>UPDATES</Text>
            </View>
          </View>

          {INITIAL_FEED.map((item) => {
            const cheered = cheeredIds.includes(item.id);
            const count = item.cheers + (cheered ? 1 : 0);

            return (
              <View
                key={item.id}
                style={[
                  styles.feedCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    borderLeftColor: item.accentColor,
                  },
                ]}
              >
                <View style={styles.cardTop}>
                  <Image source={{ uri: item.avatar }} style={styles.avatar} />
                  <View style={styles.authorMeta}>
                    <Text style={[styles.authorName, { color: colors.text }]}>{item.name}</Text>
                    <Text style={[styles.timeAgo, { color: colors.textSecondary }]}>
                      {item.timeAgo}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.emojiBadge,
                      { backgroundColor: colors.background },
                    ]}
                  >
                    <Text style={styles.emojiText}>{item.badgeEmoji}</Text>
                  </View>
                </View>

                <Text style={[styles.headline, { color: colors.text }]}>{item.headline}</Text>
                <Text style={[styles.detail, { color: colors.textSecondary }]}>{item.detail}</Text>

                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={[
                      styles.cheerBtn,
                      {
                        backgroundColor: cheered
                          ? "rgba(255, 153, 0, 0.18)"
                          : colors.background,
                        borderColor: cheered ? "#FF9900" : colors.border,
                      },
                    ]}
                    onPress={() => toggleCheer(item.id)}
                  >
                    <Text style={styles.cheerEmoji}>🎉</Text>
                    <Text
                      style={[
                        styles.cheerText,
                        { color: cheered ? "#FF9900" : colors.textSecondary },
                      ]}
                    >
                      {cheered ? "Celebrated" : "Celebrate"} • {count}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default FeedScreen;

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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 5,
  },
  livePillText: {
    color: "#FF9900",
    fontSize: 11,
    fontWeight: "900",
  },
  feedCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderLeftWidth: 4,
    borderBottomWidth: 3,
    padding: 16,
    marginBottom: 12,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    marginRight: 10,
  },
  authorMeta: {
    flex: 1,
  },
  authorName: {
    fontSize: 15,
    fontWeight: "800",
  },
  timeAgo: {
    fontSize: 12,
    fontWeight: "600",
  },
  emojiBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  emojiText: {
    fontSize: 18,
  },
  headline: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 4,
  },
  detail: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
  },
  cardActions: {
    flexDirection: "row",
  },
  cheerBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 6,
  },
  cheerEmoji: {
    fontSize: 14,
  },
  cheerText: {
    fontSize: 12,
    fontWeight: "800",
  },
});
