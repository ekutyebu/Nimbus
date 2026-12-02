import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";

export type MainTabName =
  | "Learn"
  | "Practice"
  | "Leagues"
  | "Quests"
  | "Feed"
  | "Profile"
  | "Subscription";

interface WebSidebarProps {
  activeTab: MainTabName;
  onSelectTab: (tab: MainTabName) => void;
  compact?: boolean;
}

const NAV_ITEMS: {
  name: MainTabName;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
  duoColor: string;
}[] = [
  { name: "Learn", label: "LEARN", icon: "home-outline", activeIcon: "home", duoColor: "#58CC02" },
  { name: "Practice", label: "PRACTICE", icon: "barbell-outline", activeIcon: "barbell", duoColor: "#1CB0F6" },
  { name: "Leagues", label: "LEAGUES", icon: "shield-outline", activeIcon: "shield", duoColor: "#FFC800" },
  { name: "Quests", label: "QUESTS", icon: "gift-outline", activeIcon: "gift", duoColor: "#FF9600" },
  { name: "Feed", label: "FEED", icon: "notifications-outline", activeIcon: "notifications", duoColor: "#FF4B4B" },
  { name: "Profile", label: "PROFILE", icon: "person-outline", activeIcon: "person", duoColor: "#CE82FF" },
  { name: "Subscription", label: "SUPER", icon: "sparkles-outline", activeIcon: "sparkles", duoColor: "#2B70C9" },
];

const WebSidebar: React.FC<WebSidebarProps> = ({
  activeTab,
  onSelectTab,
  compact = false,
}) => {
  const { theme, colors, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <View
      style={[
        styles.sidebar,
        {
          width: compact ? 84 : 244,
          backgroundColor: colors.tabBar,
          borderRightColor: colors.tabBarBorder,
        },
      ]}
    >
      {/* Brand Header */}
      <TouchableOpacity
        style={[styles.brandRow, compact && styles.brandRowCompact]}
        onPress={() => onSelectTab("Learn")}
        activeOpacity={0.8}
      >
        <View style={styles.brandIconWrap}>
          <Ionicons name="cloud" size={24} color="#FF9900" />
        </View>
        {!compact && <Text style={styles.brandText}>nimbus</Text>}
      </TouchableOpacity>

      {/* Navigation Links */}
      <View style={styles.navList}>
        {NAV_ITEMS.map((item) => {
          const focused = activeTab === item.name;
          return (
            <TouchableOpacity
              key={item.name}
              style={[
                styles.navItem,
                compact && styles.navItemCompact,
                focused && {
                  backgroundColor: "rgba(255, 153, 0, 0.14)",
                  borderColor: "#FF9900",
                  borderWidth: 2,
                },
              ]}
              onPress={() => onSelectTab(item.name)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={item.name}
            >
              <Ionicons
                name={focused ? item.activeIcon : item.icon}
                size={24}
                color={focused ? "#FF9900" : item.duoColor}
              />
              {!compact && (
                <Text
                  style={[
                    styles.navLabel,
                    { color: focused ? "#FF9900" : colors.textSecondary },
                  ]}
                >
                  {item.label}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Theme Footer */}
      <TouchableOpacity
        style={[
          styles.themeBtn,
          compact && styles.navItemCompact,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
        onPress={toggleTheme}
        activeOpacity={0.8}
      >
        <Ionicons
          name={isDark ? "sunny-outline" : "moon-outline"}
          size={20}
          color="#FF9900"
        />
        {!compact && (
          <Text style={[styles.themeText, { color: colors.text }]}>
            {isDark ? "Light Mode" : "Dark Mode"}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

export default WebSidebar;

const styles = StyleSheet.create({
  sidebar: {
    borderRightWidth: 2,
    paddingTop: 22,
    paddingBottom: 20,
    paddingHorizontal: 14,
    justifyContent: "space-between",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    marginBottom: 24,
    gap: 10,
  },
  brandRowCompact: {
    justifyContent: "center",
    paddingHorizontal: 0,
  },
  brandIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "rgba(255, 153, 0, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  brandText: {
    fontSize: 25,
    fontWeight: "900",
    color: "#FF9900",
    letterSpacing: -0.5,
  },
  navList: {
    flex: 1,
    gap: 6,
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "transparent",
    gap: 14,
  },
  navItemCompact: {
    justifyContent: "center",
    paddingHorizontal: 0,
  },
  navLabel: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  themeBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  themeText: {
    fontSize: 13,
    fontWeight: "700",
  },
});
