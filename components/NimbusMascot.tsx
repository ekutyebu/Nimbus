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
import { useTheme } from "../contexts/ThemeContext";

export type MascotMood = "idle" | "happy" | "sad" | "celebrating" | "thinking";

interface NimbusMascotProps {
  message: string;
  accentColor?: string;
  mood?: MascotMood;
}

const NimbusMascot: React.FC<NimbusMascotProps> = ({
  message,
  accentColor = "#FF9900",
  mood = "idle",
}) => {
  const { theme, colors } = useTheme();
  const floatY = useSharedValue(0);
  const shakeX = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (mood === "happy" || mood === "celebrating") {
      shakeX.value = 0;
      scale.value = withSequence(
        withTiming(1.16, { duration: 140 }),
        withTiming(1, { duration: 180 })
      );
      floatY.value = withRepeat(
        withSequence(
          withTiming(-8, { duration: 420 }),
          withTiming(0, { duration: 420 })
        ),
        mood === "celebrating" ? -1 : 2,
        false
      );
    } else if (mood === "sad") {
      scale.value = withTiming(0.95, { duration: 150 });
      floatY.value = withTiming(2, { duration: 250 });
      shakeX.value = withSequence(
        withTiming(-5, { duration: 70 }),
        withTiming(5, { duration: 70 }),
        withTiming(-4, { duration: 70 }),
        withTiming(0, { duration: 70 })
      );
    } else {
      scale.value = withTiming(1, { duration: 150 });
      shakeX.value = 0;
      floatY.value = withRepeat(
        withSequence(
          withTiming(-5, { duration: 1100 }),
          withTiming(0, { duration: 1100 })
        ),
        -1,
        false
      );
    }
  }, [mood, floatY, shakeX, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: floatY.value },
      { translateX: shakeX.value },
      { scale: scale.value },
    ],
  }));

  const isDark = theme === "dark";
  const eyeColor = isDark ? "#232F3E" : "#FFFFFF";
  const mouthPath =
    mood === "sad"
      ? "M27 36c2-2.5 9-2.5 11 0"
      : mood === "celebrating" || mood === "happy"
      ? "M25 31c3 4.5 11 4.5 14 0"
      : "M27 33c2 2.5 9 2.5 11 0";

  return (
    <View style={styles.row} testID="nimbus-mascot">
      <Animated.View style={[styles.avatarBox, animatedStyle]}>
        <Svg width={64} height={52} viewBox="0 0 64 52">
          <Path
            d="M16 42h33c7.2 0 13-5.6 13-12.5 0-6.2-4.6-11.4-10.7-12.3C49.5 10.1 43.2 5 35.6 5c-8.3 0-15.2 6.2-16.2 14.2C18.3 19 17.2 19 16 19 8.8 19 3 24.4 3 31s5.8 11 13 11z"
            fill={isDark ? "#FFFFFF" : "#232F3E"}
            stroke={accentColor}
            strokeWidth={3}
          />
          {mood === "happy" || mood === "celebrating" ? (
            <>
              <Path
                d="M23 27c1.5-2.5 4.5-2.5 6 0"
                stroke={eyeColor}
                strokeWidth={2.5}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M37 27c1.5-2.5 4.5-2.5 6 0"
                stroke={eyeColor}
                strokeWidth={2.5}
                strokeLinecap="round"
                fill="none"
              />
            </>
          ) : (
            <>
              <Circle cx={26} cy={27} r={3} fill={eyeColor} />
              <Circle cx={40} cy={27} r={3} fill={eyeColor} />
            </>
          )}
          <Path
            d={mouthPath}
            stroke={accentColor}
            strokeWidth={2.5}
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      </Animated.View>

      <View
        style={[
          styles.bubble,
          {
            backgroundColor: isDark ? "#132033" : "#F4F6F8",
            borderColor: isDark ? "#2B3D54" : "#D4DADA",
          },
        ]}
      >
        <Text style={[styles.bubbleText, { color: colors.text }]}>{message}</Text>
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
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1.5,
  },
  bubbleText: {
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
  },
});
