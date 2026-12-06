import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useUser } from "../contexts/UserContext";
import { useTheme } from "../contexts/ThemeContext";
import { getJobRoleById } from "../data/jobRoles";
import TopResourceBar from "../components/TopResourceBar";
import NimbusMascot from "../components/NimbusMascot";

const UPCOMING_PERKS = [
  {
    icon: "infinite" as const,
    color: "#FF4B4B",
    title: "Unlimited Hearts",
    desc: "Practice AWS architecture and exam drills without running out of hearts.",
  },
  {
    icon: "hardware-chip" as const,
    color: "#1CB0F6",
    title: "AI Cloud Coach",
    desc: "Personalized explanations for every missed IAM, VPC, or Lambda question.",
  },
  {
    icon: "cube" as const,
    color: "#FF9900",
    title: "Pro Sandbox Labs",
    desc: "Extended LocalStack & AWS hands-on scenarios with instant verification.",
  },
  {
    icon: "ribbon" as const,
    color: "#58CC02",
    title: "Certification Readiness Reports",
    desc: "Domain-by-domain scoring for SAA-C03, DVA-C02, and SOA-C02.",
  },
];

const SubscriptionScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user } = useUser();
  const { theme, colors } = useTheme();
  const isDark = theme === "dark";
  const [notified, setNotified] = useState(false);

  const roleObj = user?.selectedRole ? getJobRoleById(user.selectedRole) : undefined;
  const activePathLabel =
    user?.mode === "role" && user?.selectedRole
      ? roleObj?.displayName || user.selectedRole.replace(/_/g, " ")
      : user?.mode === "service" && user?.selectedService
      ? `AWS ${user.selectedService.toUpperCase()}`
      : "Choose AWS Path";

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
          <View
            style={[
              styles.heroCard,
              {
                backgroundColor: isDark ? "#1B263B" : "#232F3E",
                borderColor: "#FF9900",
              },
            ]}
          >
            <View style={styles.comingSoonPill}>
              <Ionicons name="sparkles" size={14} color="#111A24" />
              <Text style={styles.comingSoonPillText}>COMING SOON</Text>
            </View>

            <View style={styles.mascotWrap}>
              <NimbusMascot
                message="Super Nimbus Pro is launching soon!"
              />
            </View>

            <Text style={styles.heroTitle}>Nimbus Super</Text>
            <Text style={styles.heroSubtitle}>
              Our upcoming AWS Pro membership is currently under construction. Stay tuned!
            </Text>

            <TouchableOpacity
              style={[
                styles.notifyBtn,
                notified && { backgroundColor: "#58CC02", borderBottomColor: "#46A302" },
              ]}
              onPress={() => setNotified(true)}
            >
              <Ionicons
                name={notified ? "checkmark-circle" : "notifications-outline"}
                size={18}
                color={notified ? "#FFFFFF" : "#111A24"}
              />
              <Text style={[styles.notifyBtnText, notified && { color: "#FFFFFF" }]}>
                {notified ? "You're on the Early Access List!" : "Notify Me When Available"}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            What’s Coming in Nimbus Super
          </Text>

          {UPCOMING_PERKS.map((perk) => (
            <View
              key={perk.title}
              style={[
                styles.perkCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={[styles.perkIconBox, { backgroundColor: `${perk.color}22` }]}>
                <Ionicons name={perk.icon} size={22} color={perk.color} />
              </View>
              <View style={styles.perkBody}>
                <Text style={[styles.perkTitle, { color: colors.text }]}>{perk.title}</Text>
                <Text style={[styles.perkDesc, { color: colors.textSecondary }]}>
                  {perk.desc}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SubscriptionScreen;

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
  heroCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderBottomWidth: 4,
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
  },
  comingSoonPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FF9900",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    gap: 6,
    marginBottom: 14,
  },
  comingSoonPillText: {
    color: "#111A24",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.6,
  },
  mascotWrap: {
    marginBottom: 10,
    alignItems: "center",
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "900",
    marginBottom: 6,
  },
  heroSubtitle: {
    color: "#CBD5E1",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 16,
    maxWidth: 460,
  },
  notifyBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FF9900",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    borderBottomWidth: 4,
    borderBottomColor: "#CC7A00",
    gap: 8,
  },
  notifyBtnText: {
    color: "#111A24",
    fontSize: 14,
    fontWeight: "900",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
  },
  perkCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  perkIconBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  perkBody: {
    flex: 1,
  },
  perkTitle: {
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 2,
  },
  perkDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
});
