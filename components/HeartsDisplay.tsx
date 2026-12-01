import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
} from "react-native-reanimated";

interface HeartsDisplayProps {
  hearts: number;
  maxHearts?: number;
}

const HeartsDisplay: React.FC<HeartsDisplayProps> = ({
  hearts,
  maxHearts = 5,
}) => {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withSequence(
      withTiming(1.25, { duration: 120 }),
      withTiming(1, { duration: 150 })
    );
  }, [hearts, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[styles.container, animatedStyle]}
      accessibilityLabel={`${hearts} of ${maxHearts} hearts remaining`}
    >
      <Ionicons
        name={hearts > 0 ? "heart" : "heart-outline"}
        size={22}
        color="#FF4B4B"
      />
      <Text style={styles.count}>{hearts}</Text>
    </Animated.View>
  );
};

export default HeartsDisplay;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: "rgba(255, 75, 75, 0.14)",
  },
  count: {
    color: "#FF4B4B",
    fontSize: 15,
    fontWeight: "800",
  },
});
