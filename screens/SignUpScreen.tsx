import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import InputField from "../components/InputField";
import PrimaryButton from "../components/PrimaryButton";
import { Colors } from "../constants/colors";
import { useUser } from "../contexts/UserContext";
import { signUp, validateEmail, validatePassword, validateName } from "../services/auth";

const SignupScreen = ({ navigation }: any) => {
  const [loading, setLoading] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [name, setName] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const { updateUser } = useUser();

  const handleSignup = async () => {
    setErrorMsg(null);
    const fail = (msg: string) => {
      setErrorMsg(msg);
      Alert.alert("Error", msg);
    };

    // Validate all fields
    if (!email || !name || !password || !confirmPassword) {
      fail("Please fill in all fields");
      return;
    }

    if (!validateEmail(email)) {
      fail("Please enter a valid email address");
      return;
    }

    if (!validateName(name)) {
      fail("Name must be at least 2 characters");
      return;
    }

    if (!validatePassword(password)) {
      fail("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      fail("Passwords do not match");
      return;
    }

    setLoading(true);

    // Create account
    const result = await signUp(email, password, name);
    
    if (!result.success) {
      setLoading(false);
      fail(result.error || "Failed to create account");
      return;
    }

    // Create initial user profile
    await updateUser({
      userId: result.userId!,
      name: name,
      email: email,
      mode: null,
      level: 1,
      xp: 0,
      streakDays: 0,
      lastActiveDate: new Date().toISOString(),
      boosters: { doubleXp: 0, streakProtectors: 1 },
      badges: [],
      adventuresCompleted: [],
      dailyGoal: 10,
      notificationsEnabled: true,
    });
    
    setLoading(false);
    navigation.navigate("VerificationScreen", { email });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0D1B2A" }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          {/* App Icon */}
          <View style={styles.iconCircle}>
            <Text style={styles.iconText}>☁️</Text>
          </View>

          {/* Title */}
          <Text style={styles.title}>Start Your Cloud Journey</Text>

          {/* Input Fields */}
          <InputField 
            label="Email" 
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
          />
          <InputField 
            label="Full Name" 
            placeholder="Enter your full name"
            value={name}
            onChangeText={setName}
          />
          <InputField
            label="Password"
            placeholder="Create a password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          <InputField
            label="Confirm Password"
            placeholder="Confirm your password"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          {/* Inline Error Message (visible on Web & Mobile) */}
          {errorMsg ? (
            <Text style={{ color: "#FF4B4B", textAlign: "center", marginBottom: 12, fontWeight: "600" }}>
              {errorMsg}
            </Text>
          ) : null}

          {/* Sign Up Button */}
          {loading ? (
            <ActivityIndicator
              size="large"
              color={Colors.accent}
              style={{ marginVertical: 20 }}
            />
          ) : (
            <PrimaryButton title="Create Account" onPress={handleSignup} />
          )}

          {/* Terms and Privacy */}
          <Text style={styles.terms}>
            By creating an account, you agree to our{" "}
            <Text style={styles.link}>Terms of Service</Text> and{" "}
            <Text style={styles.link}>Privacy Policy</Text>.
          </Text>

          {/* Footer Link to Login */}
          <Text style={styles.footer}>
            Already have an account?{" "}
            <Text
              style={styles.linkDark}
              onPress={() => navigation.navigate("Login")}
            >
              Log In
            </Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  iconCircle: {
    backgroundColor: Colors.accent,
    width: 80,
    height: 80,
    borderRadius: 40,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 25,
  },
  iconText: { fontSize: 36 },
  title: {
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
    color: Colors.textPrimary,
    marginBottom: 30,
  },
  terms: {
    textAlign: "center",
    color: Colors.textPrimary,
    marginTop: 16,
    fontSize: 13,
  },
  footer: {
    textAlign: "center",
    color: Colors.textPrimary,
    marginTop: 20,
  },
  link: { color: Colors.accent, fontWeight: "700" },
  linkDark: { color: Colors.accent, fontWeight: "700" },
});

export default SignupScreen;
