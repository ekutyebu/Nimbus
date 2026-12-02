import React, { useState } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { Platform, View, StyleSheet, useWindowDimensions } from "react-native";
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
                  iconName = focused ? "notifications" : "notifications-outline";
                  duoColor = "#FF4B4B";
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
            name="Practice"
            component={LessonsListScreen}
            options={{ tabBarAccessibilityLabel: "Practice" }}
          />
          <Tab.Screen
            name="Leagues"
            component={LeaderboardScreen}
            options={{ tabBarAccessibilityLabel: "Leagues" }}
          />
          <Tab.Screen
            name="Quests"
            component={QuestsScreen}
            options={{ tabBarAccessibilityLabel: "Quests" }}
          />
          <Tab.Screen
            name="Feed"
            component={FeedScreen}
            options={{ tabBarAccessibilityLabel: "Feed" }}
          />
          <Tab.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ tabBarAccessibilityLabel: "Profile" }}
          />
          <Tab.Screen
            name="Subscription"
            component={SubscriptionScreen}
            options={{ tabBarAccessibilityLabel: "Subscription" }}
          />
        </Tab.Navigator>
      </View>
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
});
