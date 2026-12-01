module.exports = {
  preset: "jest-expo",
  moduleDirectories: ["node_modules", "<rootDir>/node_modules/expo/node_modules"],
  transformIgnorePatterns: [
    "node_modules[/\\\\](?!.*(react-native|@react-native|expo|@expo|@react-navigation|@react-native-async-storage|@react-native-community))",
  ],
  setupFiles: [],
  moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json"],
  moduleNameMapper: {
    "\\.(png|jpg|jpeg|gif|svg)$": "<rootDir>/__mocks__/fileMock.js",
  },
};
