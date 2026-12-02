import React from "react";
import { View, Text, StyleSheet, ScrollView, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useUser } from "../contexts/UserContext";
import { useLesson } from "../contexts/LessonContext";
import { useTheme } from "../contexts/ThemeContext";
import { getJobRoleById } from "../data/jobRoles";
import TopResourceBar from "../components/TopResourceBar";
import DailyQuestsCard from "../components/DailyQuestsCard";
import AdventureCard from "../components/AdventureCard";

const QuestsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user } = useUser();
  const { progress } = useLesson();
  const { theme, colors } = useTheme();

  const roleObj = user?.selectedRole ? getJobRoleById(user.selectedRole) : undefined;
  const activePathLabel =
    user?.mode === "role" && user?.selectedRole
      ? roleObj?.displayName || user.selectedRole.replace(/_/g, " ")
      : user?.mode === "service" && user?.selectedService
      ? `AWS ${user.selectedService.toUpperCase()}`
      : "Choose AWS Path";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={theme === "dark" ? "light-content" : "dark-content"} />
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <TopResourceBar
          pathEmoji={roleObj?.icon || "☁️"}
          pathLabel={activePathLabel}
          streakDays={user?.streakDays ?? 0}
          xp={user?.xp ?? 0}
          hearts={user?.hearts ?? 5}
          onPressPath={() => navigation.navigate("ChangeLearningPath")}
        />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.container}>
          <Text style={[styles.title, { color: colors.text }]}>Daily Quests</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Complete AWS goals every day to earn bonus XP and protect your streak.
          </Text>

          <DailyQuestsCard
            dailyXP={user?.dailyXP ?? 0}
            lessonsCompletedToday={Object.values(progress).filter((p) => p.completed).length}
            streakDays={user?.streakDays ?? 0}
          />

          <View style={styles.adventureBox}>
            <AdventureCard
              onStartAdventure={() =>
                navigation.navigate("Adventure", { adventureId: "s3_adventure_1" })
              }
            />
          </View>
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
  scrollContent: { padding: 16, alignItems: "center" },
  container: { width: "100%", maxWidth: 760 },
  title: { fontSize: 24, fontWeight: "800", marginBottom: 4 },
  subtitle: { fontSize: 13, marginBottom: 12 },
  adventureBox: { borderRadius: 16, overflow: "hidden", marginTop: 8 },
});
