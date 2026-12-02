import React from "react";
import { render } from "@testing-library/react-native";

jest.mock("react-native-reanimated", () => {
  const { View } = require("react-native");
  return {
    __esModule: true,
    default: { View },
    View,
    useSharedValue: (v: any) => ({ value: v }),
    useAnimatedStyle: () => ({}),
    withSequence: (v: any) => v,
    withTiming: (v: any) => v,
    withRepeat: (v: any) => v,
  };
});

jest.mock("react-native-svg", () => {
  const { View } = require("react-native");
  return {
    __esModule: true,
    default: View,
    Path: View,
    Circle: View,
  };
});

jest.mock("../../contexts/ThemeContext", () => ({
  useTheme: () => ({
    theme: "dark",
    colors: {
      background: "#0D1B2A",
      card: "#1B263B",
      text: "#FFFFFF",
      textSecondary: "#AAB4BE",
      border: "#333333",
      accent: "#FF9900",
      tabBar: "#0D1B2A",
      tabBarBorder: "#1B263B",
    },
    toggleTheme: jest.fn(),
  }),
}));

import NimbusMascot from "../NimbusMascot";

describe("NimbusMascot", () => {
  it("renders mascot SVG and speech bubble message", () => {
    const { getByTestId, getByText } = render(
      <NimbusMascot message="Ready to master Amazon S3?" />
    );
    expect(getByTestId("nimbus-mascot")).toBeTruthy();
    expect(getByText("Ready to master Amazon S3?")).toBeTruthy();
  });
});
