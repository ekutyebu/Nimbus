import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import FontAwesome5 from "react-native-vector-icons/FontAwesome5";
import { useTheme } from "../contexts/ThemeContext";

interface StreakCalendarModalProps {
  visible: boolean;
  streakDays: number;
  streakFreezes?: number;
  onClose: () => void;
  onOpenShop?: () => void;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const StreakCalendarModal: React.FC<StreakCalendarModalProps> = ({
  visible,
  streakDays,
  streakFreezes = 0,
  onClose,
  onOpenShop,
}) => {
  const { colors, theme } = useTheme();
  const isDark = theme === "dark";
  const [tab, setTab] = useState<"personal" | "friends">("personal");

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayDate = now.getDate();
  const monthLabel = now.toLocaleString("en-US", { month: "long", year: "numeric" });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay();

  // Compute next streak milestone (7, 14, 30, 60, 100, 125, 365)
  const milestones = [7, 14, 30, 60, 100, 125, 365];
  const nextGoal = milestones.find((m) => m > streakDays) ?? 365;
  const goalPct = Math.min(100, Math.round((streakDays / nextGoal) * 100));

  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const isActiveStreakDay = (day: number) => {
    if (streakDays <= 0 || day > todayDate) return false;
    return todayDate - day < Math.min(streakDays, todayDate);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={26} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Streak</Text>
          <View style={{ width: 32 }} />
        </View>

        {/* PERSONAL / FRIENDS Sub-tabs */}
        <View style={[styles.tabRow, { borderBottomColor: colors.border }]}>
          <TouchableOpacity
            onPress={() => setTab("personal")}
            style={[
              styles.tabItem,
              tab === "personal" && { borderBottomColor: "#1CB0F6", borderBottomWidth: 3 },
            ]}
          >
            <Text
              style={[
                styles.tabLabel,
                { color: tab === "personal" ? "#1CB0F6" : colors.textSecondary },
              ]}
            >
              PERSONAL
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setTab("friends")}
            style={[
              styles.tabItem,
              tab === "friends" && { borderBottomColor: "#1CB0F6", borderBottomWidth: 3 },
            ]}
          >
            <Text
              style={[
                styles.tabLabel,
                { color: tab === "friends" ? "#1CB0F6" : colors.textSecondary },
              ]}
            >
              FRIENDS
            </Text>
          </TouchableOpacity>
        </View>

        {tab === "personal" ? (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {/* Streak Hero */}
            <View style={styles.heroRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.streakBig, { color: colors.text }]}>
                  {streakDays}
                </Text>
                <Text style={[styles.streakSub, { color: colors.text }]}>
                  day streak!
                </Text>
              </View>
              <View style={styles.flameCircle}>
                <FontAwesome5 name="fire" size={44} color="#FF9900" />
              </View>
            </View>

            {/* Streak Freeze Pill */}
            <View
              style={[
                styles.freezeCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Ionicons name="snow" size={24} color="#1CB0F6" />
              <View style={{ flex: 1 }}>
                <Text style={[styles.freezeText, { color: colors.text }]}>
                  You have {streakFreezes}/2 Streak Freezes
                </Text>
                {onOpenShop && (
                  <TouchableOpacity
                    onPress={() => {
                      onClose();
                      onOpenShop();
                    }}
                  >
                    <Text style={styles.getMoreText}>GET MORE</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Monthly Streak Calendar */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Streak Calendar
            </Text>
            <View
              style={[
                styles.calendarCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.monthTitle, { color: colors.text }]}>
                {monthLabel}
              </Text>

              <View style={styles.weekdayRow}>
                {WEEKDAYS.map((d) => (
                  <Text key={d} style={[styles.weekdayText, { color: colors.textSecondary }]}>
                    {d}
                  </Text>
                ))}
              </View>

              <View style={styles.daysGrid}>
                {cells.map((day, idx) => {
                  if (day === null) {
                    return <View key={`empty_${idx}`} style={styles.dayCell} />;
                  }
                  const active = isActiveStreakDay(day);
                  const isToday = day === todayDate;
                  return (
                    <View key={`day_${day}`} style={styles.dayCell}>
                      <View
                        style={[
                          styles.dayCircle,
                          active && { backgroundColor: "#FF9900" },
                          isToday &&
                            !active && {
                              borderWidth: 2,
                              borderColor: "#FF4B4B",
                            },
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayNum,
                            {
                              color: active
                                ? "#FFFFFF"
                                : isToday
                                ? "#FF4B4B"
                                : colors.textSecondary,
                            },
                          ]}
                        >
                          {day}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Streak Goal */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Streak Goal
            </Text>
            <View
              style={[
                styles.goalCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.goalRow}>
                <View style={styles.goalBadge}>
                  <Ionicons name="calendar" size={18} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={[styles.goalTrack, { backgroundColor: colors.background }]}>
                    <View
                      style={[
                        styles.goalFill,
                        { width: `${Math.max(6, goalPct)}%` },
                      ]}
                    />
                  </View>
                  <Text style={[styles.goalCount, { color: colors.textSecondary }]}>
                    {streakDays} / {nextGoal} DAYS
                  </Text>
                </View>
                <View style={styles.goalTargetPill}>
                  <Text style={styles.goalTargetText}>{nextGoal}</Text>
                </View>
              </View>
            </View>

            {/* Streak Society */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Streak Society
            </Text>
            <View
              style={[
                styles.societyCard,
                {
                  backgroundColor: isDark ? "#132238" : colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons name="shield-checkmark" size={26} color="#1CB0F6" />
              <View style={{ flex: 1 }}>
                <Text style={[styles.societyTitle, { color: colors.text }]}>
                  365-Day AWS Cloud Society
                </Text>
                <Text style={[styles.societySub, { color: colors.textSecondary }]}>
                  Reach a 365-day streak to unlock the Obsidian Streak Badge & bonus Freezes.
                </Text>
              </View>
            </View>
          </ScrollView>
        ) : (
          <View style={styles.friendsEmpty}>
            <Ionicons name="people" size={56} color="#FF9900" />
            <Text style={[styles.friendsTitle, { color: colors.text }]}>
              Start Friend Streaks to make daily progress together!
            </Text>
            <Text style={[styles.friendsSub, { color: colors.textSecondary }]}>
              Follow learners on the Leaderboard to pair up and keep each other's AWS streaks alive.
            </Text>
            <TouchableOpacity style={styles.inviteBtn} onPress={onClose}>
              <Text style={styles.inviteBtnText}>FIND FRIENDS</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Modal>
  );
};

export default StreakCalendarModal;

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  closeBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: "800" },
  tabRow: { flexDirection: "row", borderBottomWidth: 1 },
  tabItem: { flex: 1, alignItems: "center", paddingVertical: 12 },
  tabLabel: { fontSize: 13, fontWeight: "900", letterSpacing: 0.6 },
  scrollContent: { padding: 18, paddingBottom: 36 },
  heroRow: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  streakBig: { fontSize: 44, fontWeight: "900", lineHeight: 48 },
  streakSub: { fontSize: 20, fontWeight: "800" },
  flameCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "rgba(255, 153, 0, 0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  freezeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    marginBottom: 20,
  },
  freezeText: { fontSize: 14, fontWeight: "700" },
  getMoreText: { fontSize: 12, fontWeight: "900", color: "#1CB0F6", marginTop: 4 },
  sectionTitle: { fontSize: 17, fontWeight: "800", marginBottom: 10 },
  calendarCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    marginBottom: 20,
  },
  monthTitle: { fontSize: 15, fontWeight: "800", marginBottom: 12 },
  weekdayRow: { flexDirection: "row", marginBottom: 8 },
  weekdayText: { flex: 1, textAlign: "center", fontSize: 12, fontWeight: "700" },
  daysGrid: { flexDirection: "row", flexWrap: "wrap" },
  dayCell: { width: "14.28%", alignItems: "center", paddingVertical: 5 },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  dayNum: { fontSize: 13, fontWeight: "700" },
  goalCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    marginBottom: 20,
  },
  goalRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  goalBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#FF9900",
    alignItems: "center",
    justifyContent: "center",
  },
  goalTrack: { height: 10, borderRadius: 999, overflow: "hidden", marginBottom: 4 },
  goalFill: { height: "100%", backgroundColor: "#FF9900", borderRadius: 999 },
  goalCount: { fontSize: 11, fontWeight: "800" },
  goalTargetPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: "#FF9900",
  },
  goalTargetText: { color: "#FFFFFF", fontSize: 12, fontWeight: "900" },
  societyCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
  },
  societyTitle: { fontSize: 14, fontWeight: "800", marginBottom: 2 },
  societySub: { fontSize: 12, lineHeight: 17 },
  friendsEmpty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
  },
  friendsTitle: { fontSize: 18, fontWeight: "800", textAlign: "center", marginTop: 14 },
  friendsSub: { fontSize: 13, textAlign: "center", marginTop: 8, marginBottom: 20 },
  inviteBtn: {
    backgroundColor: "#1CB0F6",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 14,
  },
  inviteBtnText: { color: "#FFFFFF", fontSize: 13, fontWeight: "900" },
});
