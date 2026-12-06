import React, { useEffect, useRef } from "react";
import { View, Animated, StyleSheet } from "react-native";

interface ConfettiBurstProps {
  visible: boolean;
}

const CONFETTI_COLORS = [
  "#58CC02",
  "#FF9900",
  "#1CB0F6",
  "#FFC800",
  "#FF4B4B",
  "#CE82FF",
];

const PIECES = Array.from({ length: 14 }).map((_, i) => ({
  id: i,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  targetX: (i % 2 === 0 ? 1 : -1) * (35 + ((i * 23) % 130)),
  targetY: 90 + ((i * 31) % 160),
  rotateDeg: `${(i % 2 === 0 ? 1 : -1) * (120 + i * 25)}deg`,
  size: 8 + (i % 3) * 3,
}));

const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ visible }) => {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      progress.setValue(0);
      Animated.timing(progress, {
        toValue: 1,
        duration: 950,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, progress]);

  if (!visible) return null;

  return (
    <View pointerEvents="none" style={styles.container}>
      {PIECES.map((p) => {
        const translateX = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, p.targetX],
        });
        const translateY = progress.interpolate({
          inputRange: [0, 0.35, 1],
          outputRange: [0, -45, p.targetY],
        });
        const opacity = progress.interpolate({
          inputRange: [0, 0.75, 1],
          outputRange: [1, 0.9, 0],
        });
        const rotate = progress.interpolate({
          inputRange: [0, 1],
          outputRange: ["0deg", p.rotateDeg],
        });

        return (
          <Animated.View
            key={p.id}
            style={[
              styles.piece,
              {
                width: p.size,
                height: p.size * 0.65,
                backgroundColor: p.color,
                opacity,
                transform: [{ translateX }, { translateY }, { rotate }],
              },
            ]}
          />
        );
      })}
    </View>
  );
};

export default ConfettiBurst;

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 50,
  },
  piece: {
    position: "absolute",
    borderRadius: 2,
  },
});
