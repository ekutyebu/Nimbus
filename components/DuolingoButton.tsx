import React from "react";
import {
  Pressable,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  View,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

export type DuolingoButtonVariant =
  | "primary"
  | "accent"
  | "danger"
  | "secondary"
  | "outline";

interface DuolingoButtonProps {
  title: string;
  onPress: () => void;
  variant?: DuolingoButtonVariant;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  haptic?: boolean;
  testID?: string;
}

const VARIANT_COLORS: Record<
  DuolingoButtonVariant,
  { bg: string; lip: string; text: string; border?: string }
> = {
  primary: { bg: "#58CC02", lip: "#46A302", text: "#FFFFFF" },
  accent: { bg: "#FF9900", lip: "#CC7A00", text: "#1B263B" },
  danger: { bg: "#FF4B4B", lip: "#EA2B2B", text: "#FFFFFF" },
  secondary: { bg: "#1B263B", lip: "#0F172A", text: "#FFFFFF" },
  outline: {
    bg: "transparent",
    lip: "#334155",
    text: "#FFFFFF",
    border: "#334155",
  },
};

const DuolingoButton: React.FC<DuolingoButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  style,
  textStyle,
  haptic = true,
  testID,
}) => {
  const pressed = useSharedValue(0);
  const palette = VARIANT_COLORS[variant];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pressed.value * 4 }],
  }));

  const handlePressIn = () => {
    if (disabled) return;
    pressed.value = withSpring(1, { damping: 18, stiffness: 300 });
  };

  const handlePressOut = () => {
    pressed.value = withSpring(0, { damping: 18, stiffness: 300 });
  };

  const handlePress = () => {
    if (disabled) return;
    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress();
  };

  return (
    <Pressable
      testID={testID}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={[styles.wrapper, disabled && styles.disabledWrapper, style]}
    >
      <View
        style={[
          styles.lip,
          { backgroundColor: disabled ? "#3A424E" : palette.lip },
        ]}
      />
      <Animated.View
        style={[
          styles.face,
          {
            backgroundColor: disabled ? "#4B5563" : palette.bg,
            borderColor: palette.border || "transparent",
            borderWidth: palette.border ? 2 : 0,
          },
          animatedStyle,
        ]}
      >
        <Text
          style={[
            styles.text,
            { color: disabled ? "#9CA3AF" : palette.text },
            textStyle,
          ]}
        >
          {title}
        </Text>
      </Animated.View>
    </Pressable>
  );
};

export default DuolingoButton;

const styles = StyleSheet.create({
  wrapper: {
    position: "relative",
    width: "100%",
    paddingBottom: 4,
  },
  disabledWrapper: {
    opacity: 0.7,
  },
  lip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 4,
    bottom: 0,
    borderRadius: 14,
  },
  face: {
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
});
