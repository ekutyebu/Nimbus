import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";

export interface DailyQuest {
  id: string;
  title: string;
  current: number;
  target: number;
  rewardXP: number;
  icon: keyof typeof Ionicons.glyphMap;
}

interface DailyQuestsCardProps {
  dailyXP: number;
  lessonsCompletedToday: number;
  streakDays: number;
}

const DailyQuestsCard: React.FC<DailyQuestsCardProps> = ({
  dailyXP,
  lessonsCompletedToday,
  streakDays,
}) => {
  const { colors } = useTheme();

  const quests: DailyQuest[] = [
    {
      id: "quest_xp",
      title: "Earn 50 XP today",
      current: Math.min(dailyXP, 50),
      target: 50,
      rewardXP: 20,
      icon: "flash",
    },
    {
      id: "quest_lessons",
      title: "Complete 2 lessons",
      current: Math.min(lessonsCompletedToday, 2),
      target: 2,
      rewardXP: 30,
      icon: "book",
    },
    {
      id: "quest_streak",
      title: "Keep your streak alive",
      current: streakDays > 0 ? 1 : 0,
      target: 1,
      rewardXP: 15,
      icon: "flame",
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.text }]}>Daily Quests</Text>
        <Ionicons name="gift-outline" size={20} color="#FF9900" />
      </View>

      {quests.map((quest) => {
        const pct = Math.min((quest.current / quest.target) * 100, 100);
        const done = quest.current >= quest.target;

        return (
          <View key={quest.id} style={styles.questRow}>
            <View
              style={[
                styles.iconBox,
                { backgroundColor: done ? "rgba(88, 204, 2, 0.18)" : "rgba(255, 153, 0, 0.14)" },
              ]}
            >
              <Ionicons
                name={done ? "checkmark-circle" : quest.icon}
                size={20}
                color={done ? "#58CC02" : "#FF9900"}
              />
            </View>
            <View style={styles.questInfo}>
              <View style={styles.questTitleRow}>
                <Text style={[styles.questTitle, { color: colors.text }]}>
                  {quest.title}
                </Text>
                <Text style={[styles.questCount, { color: colors.textSecondary }]}>
                  {quest.current}/{quest.target}
                </Text>
              </View>
              <View style={[styles.progressTrack, { backgroundColor: colors.background }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${pct}%`,
                      backgroundColor: done ? "#58CC02" : "#FF9900",
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
};

export default DailyQuestsCard;

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    marginVertical: 12,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
  },
  questRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 12,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  questInfo: {
    flex: 1,
  },
  questTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  questTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  questCount: {
    fontSize: 12,
    fontWeight: "700",
  },
  progressTrack: {
    height: 8,
    borderRadius: 6,
    overflow: "hidden",
  },
  progressFill: {
    height: 8,
    borderRadius: 6,
  },
});
