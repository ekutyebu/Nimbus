import React, { useState } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import {
  Platform,
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";

import DashboardScreen from "../screens/DashboardScreen";
import LessonsListScreen from "../screens/LessonsListScreen";
import QuestsScreen from "../screens/QuestsScreen";
import LeaderboardScreen from "../screens/LeaderBoardScreen";
import FeedScreen from "../screens/FeedScreen";
import ProfileScreen from "../screens/ProfileScreen";
import SubscriptionScreen from "../screens/SubscriptionScreen";
import WebSidebar, { MainTabName } from "../components/WebSidebar";
import { useTheme } from "../contexts/ThemeContext";

const Tab = createBottomTabNavigator();

const MainApp: React.FC = () => {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const navigation = useNavigation<any>();
  const [activeTab, setActiveTab] = useState<MainTabName>("Learn");
  const [moreMenuVisible, setMoreMenuVisible] = useState(false);

  const isDesktopWeb = width >= 900;
  const isCompactSidebar = width < 1160;

  const handleSelectTab = (tab: MainTabName) => {
    setActiveTab(tab);
    navigation.navigate("MainApp", { screen: tab });
  };

  return (
    <View
      style={[
        styles.root,
        {
          flexDirection: isDesktopWeb ? "row" : "column",
          backgroundColor: colors.background,
        },
      ]}
    >
      {isDesktopWeb && (
        <WebSidebar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          compact={isCompactSidebar}
        />
      )}

      <View style={styles.contentArea}>
        <Tab.Navigator
          screenListeners={{
            state: (e: any) => {
              const state = e.data?.state;
              if (state && Array.isArray(state.routes)) {
                const currentRoute = state.routes[state.index]?.name as MainTabName | undefined;
                if (currentRoute) setActiveTab(currentRoute);
              }
            },
          }}
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarShowLabel: false,
            tabBarStyle: isDesktopWeb
              ? { display: "none" }
              : {
                  backgroundColor: colors.tabBar,
                  borderTopColor: colors.tabBarBorder,
                  borderTopWidth: 2,
                  height: Platform.OS === "ios" ? 84 : 64,
                  paddingBottom: Platform.OS === "ios" ? 24 : 8,
                  paddingTop: 8,
                },
            tabBarActiveTintColor: colors.accent,
            tabBarInactiveTintColor: colors.textSecondary,
            tabBarIcon: ({ focused }) => {
              let iconName: keyof typeof Ionicons.glyphMap = "home-outline";
              let duoColor = "#58CC02";
              const awsHighlight = "#FF9900";

              switch (route.name) {
                case "Learn":
                  iconName = focused ? "home" : "home-outline";
                  duoColor = "#58CC02";
                  break;
                case "Practice":
                  iconName = focused ? "barbell" : "barbell-outline";
                  duoColor = "#1CB0F6";
                  break;
                case "Leagues":
                  iconName = focused ? "shield" : "shield-outline";
                  duoColor = "#FFC800";
                  break;
                case "Quests":
                  iconName = focused ? "gift" : "gift-outline";
                  duoColor = "#FF9600";
                  break;
                case "Feed":
                  iconName = focused ? "heart" : "heart-outline";
                  duoColor = "#FF4B4B";
                  break;
                case "More":
                  iconName = "ellipsis-horizontal-circle";
                  duoColor = "#CE82FF";
                  break;
                case "Profile":
                  iconName = focused ? "person" : "person-outline";
                  duoColor = "#CE82FF";
                  break;
                case "Subscription":
                  iconName = focused ? "sparkles" : "sparkles-outline";
                  duoColor = "#2B70C9";
                  break;
              }

              return (
                <View
                  style={[
                    styles.iconBox,
                    focused && {
                      backgroundColor: "rgba(255, 153, 0, 0.16)",
                      borderColor: awsHighlight,
                      borderWidth: 2,
                    },
                  ]}
                >
                  <Ionicons
                    name={iconName}
                    size={23}
                    color={focused ? awsHighlight : duoColor}
                  />
                </View>
              );
            },
          })}
        >
          <Tab.Screen
            name="Learn"
            component={DashboardScreen}
            options={{ tabBarAccessibilityLabel: "Learn" }}
          />
          <Tab.Screen
            name="Quests"
            component={QuestsScreen}
            options={{ tabBarAccessibilityLabel: "Quests" }}
          />
          <Tab.Screen
            name="Leagues"
            component={LeaderboardScreen}
            options={{ tabBarAccessibilityLabel: "Leagues" }}
          />
          <Tab.Screen
            name="Feed"
            component={FeedScreen}
            options={{ tabBarAccessibilityLabel: "Feed" }}
          />
          <Tab.Screen
            name="More"
            component={LessonsListScreen}
            options={{
              tabBarAccessibilityLabel: "More",
              tabBarButton: (props: any) => (
                <TouchableOpacity
                  {...props}
                  onPress={() => setMoreMenuVisible(true)}
                />
              ),
            }}
          />
          <Tab.Screen
            name="Practice"
            component={LessonsListScreen}
            options={{ tabBarButton: () => null, tabBarItemStyle: { display: "none" } }}
          />
          <Tab.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ tabBarButton: () => null, tabBarItemStyle: { display: "none" } }}
          />
          <Tab.Screen
            name="Subscription"
            component={SubscriptionScreen}
            options={{ tabBarButton: () => null, tabBarItemStyle: { display: "none" } }}
          />
        </Tab.Navigator>
      </View>

      {/* Duolingo-style "..." More Menu Sheet */}
      <Modal
        visible={moreMenuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMoreMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.moreOverlay}
          activeOpacity={1}
          onPress={() => setMoreMenuVisible(false)}
        >
          <View
            style={[
              styles.moreSheet,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {[
              {
                label: "Practice Hub",
                icon: "barbell" as const,
                color: "#1CB0F6",
                onPress: () => handleSelectTab("Practice"),
              },
              {
                label: "Profile & Badges",
                icon: "person" as const,
                color: "#CE82FF",
                onPress: () => handleSelectTab("Profile"),
              },
              {
                label: "AWS Stories & Radio",
                icon: "chatbubbles" as const,
                color: "#58CC02",
                onPress: () => navigation.navigate("StoryAudio", { mode: "story" }),
              },
              {
                label: "Super Nimbus",
                icon: "sparkles" as const,
                color: "#2B70C9",
                onPress: () => handleSelectTab("Subscription"),
              },
            ].map((item) => (
              <TouchableOpacity
                key={item.label}
                style={[styles.moreRow, { borderBottomColor: colors.border }]}
                onPress={() => {
                  setMoreMenuVisible(false);
                  item.onPress();
                }}
              >
                <View style={[styles.moreIconBox, { backgroundColor: `${item.color}22` }]}>
                  <Ionicons name={item.icon} size={20} color={item.color} />
                </View>
                <Text style={[styles.moreLabel, { color: colors.text }]}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

export default MainApp;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  contentArea: {
    flex: 1,
  },
  iconBox: {
    width: 42,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  moreOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
    padding: 14,
    paddingBottom: 78,
  },
  moreSheet: {
    borderRadius: 18,
    borderWidth: 1.5,
    overflow: "hidden",
  },
  moreRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  moreIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  moreLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: "700",
  },
});
