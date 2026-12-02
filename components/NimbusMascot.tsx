import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

interface NimbusMascotProps {
  message: string;
  accentColor?: string;
}

const NimbusMascot: React.FC<NimbusMascotProps> = ({
  message,
  accentColor = "#FF9900",
}) => {
  const floatY = useSharedValue(0);

  useEffect(() => {
    floatY.value = withRepeat(
      withSequence(
        withTiming(-5, { duration: 1100 }),
        withTiming(0, { duration: 1100 })
      ),
      -1,
      false
    );
  }, [floatY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  return (
    <View style={styles.row} testID="nimbus-mascot">
      <Animated.View style={[styles.avatarBox, animatedStyle]}>
        <Svg width={64} height={52} viewBox="0 0 64 52">
          {/* Cloud body */}
          <Path
            d="M16 42h33c7.2 0 13-5.6 13-12.5 0-6.2-4.6-11.4-10.7-12.3C49.5 10.1 43.2 5 35.6 5c-8.3 0-15.2 6.2-16.2 14.2C18.3 19 17.2 19 16 19 8.8 19 3 24.4 3 31s5.8 11 13 11z"
            fill="#FFFFFF"
            stroke={accentColor}
            strokeWidth={3}
          />
          {/* Eyes */}
          <Circle cx={26} cy={27} r={3} fill="#1B263B" />
          <Circle cx={40} cy={27} r={3} fill="#1B263B" />
          {/* Smile */}
          <Path
            d="M27 33c2 2.5 9 2.5 11 0"
            stroke={accentColor}
            strokeWidth={2.5}
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      </Animated.View>

      <View style={styles.bubble}>
        <Text style={styles.bubbleText}>{message}</Text>
      </View>
    </View>
  );
};

export default NimbusMascot;

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  avatarBox: {
    width: 68,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  bubble: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  bubbleText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
  },
});
