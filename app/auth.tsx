import "@/global.css";
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router } from "expo-router";
import { useAuthStore } from "@/store/authStore";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { useLanguage } from "@/context/LanguageContext";

type Panel = "signin" | "signup" | "guest";

const GENDERS = ["male", "female"] as const;

export default function AuthScreen() {
  const [panel, setPanel] = useState<Panel>("signin");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sign in fields
  const [siUsername, setSiUsername] = useState("");
  const [siPassword, setSiPassword] = useState("");

  // Sign up fields
  const [suUsername, setSuUsername] = useState("");
  const [suEmail, setSuEmail] = useState("");
  const [suGender, setSuGender] = useState<"male" | "female">("male");
  const [suPassword, setSuPassword] = useState("");

  const { signin, signup, guest } = useAuthStore();
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isPortrait = height > width;

  const handleSuccess = () => router.replace("/(main)/" as any);

  const handleSignIn = async () => {
    if (!siUsername.trim() || !siPassword.trim()) {
      setError(t("auth", "fillFields"));
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      await signin(siUsername.trim(), siPassword.trim());
      handleSuccess();
    } catch (e: any) {
      setError(
        e?.response?.data?.message ?? e?.message ?? t("auth", "signInFailed"),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!suUsername.trim() || !suEmail.trim() || !suPassword.trim()) {
      setError(t("auth", "fillFields"));
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      await signup({
        username: suUsername.trim(),
        email: suEmail.trim(),
        gender: suGender,
        password: suPassword.trim(),
      });
      handleSuccess();
    } catch (e: any) {
      setError(
        e?.response?.data?.message ?? e?.message ?? t("auth", "signUpFailed"),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuest = async () => {
    setError(null);
    setIsLoading(true);
    try {
      await guest();
      handleSuccess();
    } catch (e: any) {
      setError(
        e?.response?.data?.message ?? e?.message ?? t("auth", "guestFailed"),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const switchPanel = (next: Panel) => {
    setError(null);
    setPanel(next);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#000" }}>
      <SafeAreaView
        edges={["top", "bottom", "left", "right"]}
        style={{ flex: 1 }}
      >
        <View className="flex-1 bg-gray-950">
          <View
            className="absolute z-10"
            style={{ top: insets.top + 12, right: 16 }}
          >
            <LanguageSwitcher />
          </View>
          <View className={`flex-1 ${isPortrait ? "flex-col" : "flex-row"}`}>
            {/* Left branding panel */}
            <View
              className={`${isPortrait ? "items-center px-6 pt-8 pb-5" : "w-64 items-center justify-center px-8"} bg-gray-900 gap-3`}
            >
              <View
                className={`${isPortrait ? "w-14 h-14 rounded-xl" : "w-20 h-20 rounded-2xl"} bg-primary-500 items-center justify-center`}
              >
                <Text
                  className={`${isPortrait ? "text-3xl" : "text-4xl"} font-bold text-gray-950`}
                >
                  J
                </Text>
              </View>
              <Text
                className={`${isPortrait ? "text-xl" : "text-2xl"} font-bold text-white text-center`}
              >
                JokerClash
              </Text>
              <Text
                className={`${isPortrait ? "text-xs leading-4" : "text-sm leading-5"} text-gray-400 text-center`}
              >
                {t("auth", "tagline")}
              </Text>
            </View>

            {/* Right auth panel */}
            <KeyboardAvoidingView
              className="flex-1"
              behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
              <ScrollView
                contentContainerStyle={{
                  flexGrow: 1,
                  justifyContent: isPortrait ? "flex-start" : "center",
                  paddingHorizontal: isPortrait ? 20 : 40,
                  paddingTop: isPortrait ? 20 : 72,
                  paddingBottom: isPortrait ? 24 : 32,
                }}
                keyboardShouldPersistTaps="handled"
              >
                {/* Tab switcher */}
                <View
                  className={`flex-row mb-6 bg-gray-800 rounded-xl p-1 ${isPortrait ? "self-stretch" : "self-start"}`}
                  style={
                    isPortrait
                      ? { width: "100%", maxWidth: 384, alignSelf: "center" }
                      : undefined
                  }
                >
                  {(["signin", "signup", "guest"] as Panel[]).map((p) => (
                    <TouchableOpacity
                      key={p}
                      onPress={() => switchPanel(p)}
                      className={`items-center justify-center rounded-lg ${isPortrait ? "flex-1 py-3" : "px-5 py-2"} ${panel === p ? "bg-primary-500" : ""}`}
                    >
                      <Text
                        className={`text-sm font-semibold ${panel === p ? "text-gray-950" : "text-gray-400"}`}
                      >
                        {p === "signin"
                          ? t("auth", "signIn")
                          : p === "signup"
                            ? t("auth", "signUp")
                            : t("auth", "guest")}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {error && (
                  <View
                    className="bg-red-900/50 border border-red-700 rounded-lg px-4 py-3 mb-4"
                    style={
                      isPortrait
                        ? { width: "100%", maxWidth: 384, alignSelf: "center" }
                        : undefined
                    }
                  >
                    <Text className="text-red-300 text-sm">{error}</Text>
                  </View>
                )}

                {/* Sign In */}
                {panel === "signin" && (
                  <View
                    className="gap-4 max-w-sm"
                    style={{
                      width: "100%",
                      maxWidth: 384,
                      alignSelf: isPortrait ? "center" : "flex-start",
                    }}
                  >
                    <Text className="text-white text-xl font-bold mb-2">
                      {t("auth", "welcome")}
                    </Text>
                    <TextInput
                      className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
                      placeholder={t("auth", "username")}
                      placeholderTextColor="#6b7280"
                      value={siUsername}
                      onChangeText={setSiUsername}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                    <TextInput
                      className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
                      placeholder={t("auth", "password")}
                      placeholderTextColor="#6b7280"
                      value={siPassword}
                      onChangeText={setSiPassword}
                      secureTextEntry
                    />
                    <TouchableOpacity
                      onPress={handleSignIn}
                      disabled={isLoading}
                      className="bg-primary-500 rounded-xl py-3 items-center mt-2"
                    >
                      {isLoading ? (
                        <ActivityIndicator color="#111827" />
                      ) : (
                        <Text className="text-gray-950 font-bold text-base">
                          {t("auth", "signIn")}
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                )}

                {/* Sign Up */}
                {panel === "signup" && (
                  <View
                    className="gap-4 max-w-sm"
                    style={{
                      width: "100%",
                      maxWidth: 384,
                      alignSelf: isPortrait ? "center" : "flex-start",
                    }}
                  >
                    <Text className="text-white text-xl font-bold mb-2">
                      {t("auth", "createAccount")}
                    </Text>
                    <TextInput
                      className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
                      placeholder={t("auth", "username")}
                      placeholderTextColor="#6b7280"
                      value={suUsername}
                      onChangeText={setSuUsername}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                    <TextInput
                      className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
                      placeholder={t("auth", "email")}
                      placeholderTextColor="#6b7280"
                      value={suEmail}
                      onChangeText={setSuEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                    {/* Gender toggle */}
                    <View className="flex-row gap-3">
                      {GENDERS.map((g) => (
                        <TouchableOpacity
                          key={g}
                          onPress={() => setSuGender(g)}
                          className={`flex-1 py-3 rounded-xl items-center border ${suGender === g ? "bg-primary-500 border-primary-500" : "border-gray-700 bg-gray-800"}`}
                        >
                          <Text
                            className={`font-semibold capitalize ${suGender === g ? "text-gray-950" : "text-gray-400"}`}
                          >
                            {t("auth", g)}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                    <TextInput
                      className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
                      placeholder={t("auth", "password")}
                      placeholderTextColor="#6b7280"
                      value={suPassword}
                      onChangeText={setSuPassword}
                      secureTextEntry
                    />
                    <TouchableOpacity
                      onPress={handleSignUp}
                      disabled={isLoading}
                      className="bg-primary-500 rounded-xl py-3 items-center mt-2"
                    >
                      {isLoading ? (
                        <ActivityIndicator color="#111827" />
                      ) : (
                        <Text className="text-gray-950 font-bold text-base">
                          {t("auth", "createAccountButton")}
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                )}

                {/* Guest */}
                {panel === "guest" && (
                  <View
                    className="max-w-sm gap-4"
                    style={{
                      width: "100%",
                      maxWidth: 384,
                      alignSelf: isPortrait ? "center" : "flex-start",
                    }}
                  >
                    <Text className="text-white text-xl font-bold mb-2">
                      {t("auth", "playGuest")}
                    </Text>
                    <Text className="text-gray-400 text-sm leading-5">
                      {t("auth", "guestDescription")}
                    </Text>
                    <TouchableOpacity
                      onPress={handleGuest}
                      disabled={isLoading}
                      className="bg-primary-500 rounded-xl py-3 items-center mt-4"
                    >
                      {isLoading ? (
                        <ActivityIndicator color="#111827" />
                      ) : (
                        <Text className="text-gray-950 font-bold text-base">
                          {t("auth", "continueGuest")}
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              </ScrollView>
            </KeyboardAvoidingView>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
