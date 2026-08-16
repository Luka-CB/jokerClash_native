import "@/global.css";
import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  LayoutChangeEvent,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";
import { useAuthStore } from "@/store/authStore";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { useLanguage } from "@/context/LanguageContext";
import GoogleIcon from "@/svgs/GoogleIcon";
import apiClient, { getResolvedApiOrigin } from "@/utils/axios";
import { useAvatarStore } from "@/store/avatarStore";

type Panel = "signin" | "signup" | "guest";
type RecoveryMode = "password" | "username" | null;

const GENDERS = ["male", "female"] as const;

const isLoopbackHost = (url: string) => {
  try {
    const host = new URL(url).hostname;
    return host === "localhost" || host === "127.0.0.1" || host === "::1";
  } catch {
    return false;
  }
};

const getExpoLanOrigin = (): string | null => {
  const hostUri =
    (Constants.expoConfig as any)?.hostUri ||
    (Constants as any)?.manifest?.debuggerHost ||
    (Constants as any)?.manifest2?.extra?.expoGo?.debuggerHost;

  if (!hostUri) return null;

  const host = hostUri.split(":")[0];
  if (!host || host === "localhost" || host === "127.0.0.1") return null;

  return `http://${host}:5000`;
};

const getApiErrorMessage = (error: any, fallback: string) => {
  const responseData = error?.response?.data;

  return (
    responseData?.error?.message ||
    responseData?.message ||
    responseData?.msg ||
    error?.message ||
    fallback
  );
};

export default function AuthScreen() {
  const params = useLocalSearchParams<{
    oauthError?: string;
    oauthErrorCode?: string;
  }>();
  const scrollRef = useRef<ScrollView>(null);
  const [panel, setPanel] = useState<Panel>("signin");
  const [isLoading, setIsLoading] = useState(false);
  const [isResendingVerification, setIsResendingVerification] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [recoveryMode, setRecoveryMode] = useState<RecoveryMode>(null);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryMessage, setRecoveryMessage] = useState<string | null>(null);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<
    string | null
  >(null);
  const [showVerificationActions, setShowVerificationActions] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [signupPasswordY, setSignupPasswordY] = useState(0);
  const [signupConfirmPasswordY, setSignupConfirmPasswordY] = useState(0);

  // Sign in fields
  const [siUsername, setSiUsername] = useState("");
  const [siPassword, setSiPassword] = useState("");
  const [siPasswordVisible, setSiPasswordVisible] = useState(false);

  // Sign up fields
  const [suFirstName, setSuFirstName] = useState("");
  const [suLastName, setSuLastName] = useState("");
  const [suUsername, setSuUsername] = useState("");
  const [suEmail, setSuEmail] = useState("");
  const [suAvatar, setSuAvatar] = useState("");
  const [suGender, setSuGender] = useState<"male" | "female">("male");
  const [suPassword, setSuPassword] = useState("");
  const [suConfirmPassword, setSuConfirmPassword] = useState("");
  const [suPasswordVisible, setSuPasswordVisible] = useState(false);
  const [suConfirmPasswordVisible, setSuConfirmPasswordVisible] =
    useState(false);

  const { signin, signup, guest } = useAuthStore();
  const { avatars, status: avatarStatus, getAvatars } = useAvatarStore();
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isPortrait = height > width;
  const firstNameLabel =
    t("accountScreen", "profile.firstName") || "First Name";
  const lastNameLabel = t("accountScreen", "profile.lastName") || "Last Name";
  const signInLabel = t("auth", "signIn") || "Sign In";
  const signUpLabel = t("auth", "signUp") || "Sign Up";
  const guestLabel = t("auth", "guest") || "Guest";
  const closeLabel = t("auth", "close") || "Close";
  const usernameLabel = t("auth", "username") || "Username";
  const emailLabel = t("auth", "email") || "Email";
  const passwordLabel = t("auth", "password") || "Password";
  const confirmPasswordLabel =
    t("auth", "confirmPassword") || "Confirm password";
  const googleSignInLabel = t("auth", "googleSignIn") || "Sign in with Google";
  const createAccountLabel = t("auth", "createAccount") || "Create account";
  const createAccountButtonLabel =
    t("auth", "createAccountButton") || "Create Account";
  const welcomeLabel = t("auth", "welcome") || "Welcome back";
  const playGuestLabel = t("auth", "playGuest") || "Play without an account";
  const guestDescriptionLabel =
    t("auth", "guestDescription") || "Jump in instantly as a guest.";
  const taglineLabel =
    t("auth", "tagline") || "The classic card game, now on your device.";
  const forgotPasswordLabel = t("auth", "forgotPassword") || "Forgot password?";
  const forgotUsernameLabel = t("auth", "forgotUsername") || "Forgot username?";
  const recoveryEmailRequiredLabel =
    t("auth", "recoveryEmailRequired") || "Please enter your email.";
  const recoveryPasswordHintLabel =
    t("auth", "recoveryPasswordHint") ||
    "Enter your account email to receive password reset instructions.";
  const recoveryUsernameHintLabel =
    t("auth", "recoveryUsernameHint") ||
    "Enter your account email to receive your username.";
  const recoverySendEmailLabel = t("auth", "recoverySendEmail") || "Send Email";
  const recoveryCancelLabel = t("auth", "recoveryCancel") || "Cancel";
  const recoveryPasswordSentLabel =
    t("auth", "recoveryPasswordSent") ||
    "Password recovery email sent. Check your inbox and spam folder.";
  const recoveryUsernameSentLabel =
    t("auth", "recoveryUsernameSent") ||
    "Username recovery email sent. Check your inbox and spam folder.";
  const recoverySendFailedLabel =
    t("auth", "recoverySendFailed") || "Could not send recovery email.";
  const verifyEmailFirstSentLabel =
    t("auth", "verifyEmailFirstSent") ||
    "Please verify your email first. We sent you a verification email.";
  const verifyEmailFirstUnconfirmedLabel =
    t("auth", "verifyEmailFirstUnconfirmed") ||
    "Please verify your email first. Your account was created, but verification email delivery is not confirmed yet. Please try signing in again later to resend it.";
  const verifyEmailBeforeSignInLabel =
    t("auth", "verifyEmailBeforeSignIn") ||
    "Please verify your email before signing in.";
  const resendVerificationEmailLabel =
    t("auth", "resendVerificationEmail") || "Resend verification email";
  const verifyEmailResentLabel =
    t("auth", "verifyEmailResent") ||
    "Verification email sent. Check your inbox and spam folder.";
  const verifyEmailResendFailedLabel =
    t("auth", "verifyEmailResendFailed") ||
    "Could not resend the verification email right now. Please try again shortly.";
  const passwordsDoNotMatchLabel =
    t("auth", "passwordsDoNotMatch") || "Passwords do not match.";

  useEffect(() => {
    if (
      panel === "signup" &&
      avatars.length === 0 &&
      avatarStatus !== "loading"
    ) {
      void getAvatars();
    }
  }, [panel, avatars.length, avatarStatus, getAvatars]);

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates?.height ?? 0);
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    const oauthErrorCode =
      typeof params.oauthErrorCode === "string"
        ? params.oauthErrorCode.trim()
        : "";
    const oauthError =
      typeof params.oauthError === "string" ? params.oauthError.trim() : "";
    const translatedOauthError =
      oauthErrorCode === "googleEmailAlreadyRegistered"
        ? t("auth", "googleEmailAlreadyRegistered")
        : "";
    if (oauthErrorCode) {
      setError(translatedOauthError || oauthError || null);
      return;
    }
    if (
      oauthError ===
      "This email is already registered with a password account. Please sign in with your username/password."
    ) {
      setError(t("auth", "googleEmailAlreadyRegistered") || oauthError);
      return;
    }
    if (oauthError) {
      setError(oauthError);
    }
  }, [params.oauthError, params.oauthErrorCode, t]);

  const handleSuccess = () => router.replace("/(main)/" as any);

  const handleSignupFieldLayout = (event: LayoutChangeEvent) => {
    setSignupPasswordY(event.nativeEvent.layout.y);
  };

  const handleSignupConfirmFieldLayout = (event: LayoutChangeEvent) => {
    setSignupConfirmPasswordY(event.nativeEvent.layout.y);
  };

  const handleSignupPasswordFocus = () => {
    if (panel !== "signup") return;

    setTimeout(
      () => {
        const offset = isPortrait ? 180 : 120;
        const targetY = Math.max(0, signupPasswordY - offset);
        scrollRef.current?.scrollTo({ x: 0, y: targetY, animated: true });
      },
      Platform.OS === "ios" ? 120 : 180,
    );
  };

  const handleSignupConfirmPasswordFocus = () => {
    if (panel !== "signup") return;

    setTimeout(
      () => {
        const offset = isPortrait ? 180 : 120;
        const targetY = Math.max(0, signupConfirmPasswordY - offset);
        scrollRef.current?.scrollTo({ x: 0, y: targetY, animated: true });
      },
      Platform.OS === "ios" ? 120 : 180,
    );
  };

  const sendVerificationEmail = async (email?: string) => {
    if (!email) return false;

    try {
      const redirectUri = Linking.createURL("verify-email");
      await apiClient.post("/emails/send-email/verify-email", {
        email,
        redirectUri,
      });
      return true;
    } catch (err: any) {
      if (err?.response?.status !== 401) {
        console.warn("Failed to send verification email:", err?.message || err);
      }
      return false;
    }
  };

  const handleUnverifiedUser = async (fromSignup: boolean, email?: string) => {
    const verificationEmailSent = fromSignup
      ? await sendVerificationEmail(email)
      : false;

    await useAuthStore.getState().logout();
    setPendingVerificationEmail(email ?? null);
    setResendMessage(null);
    setShowVerificationActions(Boolean(email));
    setPanel("signin");
    setError(
      fromSignup
        ? verificationEmailSent
          ? verifyEmailFirstSentLabel
          : verifyEmailFirstUnconfirmedLabel
        : verifyEmailBeforeSignInLabel,
    );
  };

  const handleResendVerificationEmail = async () => {
    if (!pendingVerificationEmail || isResendingVerification) return;

    setIsResendingVerification(true);
    setResendMessage(null);

    const verificationEmailSent = await sendVerificationEmail(
      pendingVerificationEmail,
    );

    setResendMessage(
      verificationEmailSent
        ? verifyEmailResentLabel
        : verifyEmailResendFailedLabel,
    );
    setIsResendingVerification(false);
  };

  const handleRecoveryRequest = async () => {
    if (!recoveryMode) return;

    const email = recoveryEmail.trim();
    if (!email) {
      setError(recoveryEmailRequiredLabel);
      return;
    }

    setError(null);
    setRecoveryMessage(null);
    setIsLoading(true);

    try {
      const endpoint =
        recoveryMode === "password"
          ? "/emails/send-email/change-password"
          : "/emails/send-email/recover-username";

      const redirectUri =
        recoveryMode === "password"
          ? Linking.createURL("change-password")
          : undefined;

      await apiClient.post(endpoint, {
        email,
        redirectUri,
      });

      setRecoveryMessage(
        recoveryMode === "password"
          ? recoveryPasswordSentLabel
          : recoveryUsernameSentLabel,
      );
    } catch (e: any) {
      setError(getApiErrorMessage(e, recoverySendFailedLabel));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async () => {
    if (!siUsername.trim() || !siPassword.trim()) {
      setError(t("auth", "fillFields"));
      return;
    }
    setError(null);
    setResendMessage(null);
    setShowVerificationActions(false);
    setRecoveryMode(null);
    setRecoveryMessage(null);
    setIsLoading(true);
    try {
      const user = await signin(siUsername.trim(), siPassword.trim());
      if (!user.isGuest && !user.isVerified) {
        await handleUnverifiedUser(false, user.email);
        return;
      }
      handleSuccess();
    } catch (e: any) {
      setError(getApiErrorMessage(e, t("auth", "signInFailed")));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (
      !suUsername.trim() ||
      !suEmail.trim() ||
      !suPassword.trim() ||
      !suConfirmPassword.trim() ||
      !suAvatar
    ) {
      setError(t("auth", "fillFields"));
      return;
    }

    if (suPassword.trim() !== suConfirmPassword.trim()) {
      setError(passwordsDoNotMatchLabel);
      return;
    }

    setError(null);
    setResendMessage(null);
    setShowVerificationActions(false);
    setRecoveryMode(null);
    setRecoveryMessage(null);
    setIsLoading(true);
    try {
      const user = await signup({
        firstName: suFirstName.trim() || undefined,
        lastName: suLastName.trim() || undefined,
        username: suUsername.trim(),
        email: suEmail.trim(),
        avatar: suAvatar,
        gender: suGender,
        password: suPassword.trim(),
      });

      if (!user.isGuest && !user.isVerified) {
        await handleUnverifiedUser(true, user.email);
        return;
      }

      handleSuccess();
    } catch (e: any) {
      setError(getApiErrorMessage(e, t("auth", "signUpFailed")));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuest = async () => {
    setError(null);
    setResendMessage(null);
    setShowVerificationActions(false);
    setRecoveryMode(null);
    setRecoveryMessage(null);
    setIsLoading(true);
    try {
      await guest();
      handleSuccess();
    } catch (e: any) {
      setError(getApiErrorMessage(e, t("auth", "guestFailed")));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setResendMessage(null);
    setShowVerificationActions(false);
    setRecoveryMode(null);
    setRecoveryMessage(null);
    setIsLoading(true);
    try {
      const configuredOrigin = process.env.EXPO_PUBLIC_API_URL?.trim().replace(
        /\/+$/,
        "",
      );
      const configuredOAuthOrigin =
        process.env.EXPO_PUBLIC_OAUTH_BASE_URL?.trim().replace(/\/+$/, "");

      let origin =
        configuredOAuthOrigin ||
        configuredOrigin ||
        (await getResolvedApiOrigin());

      if (Platform.OS !== "web" && isLoopbackHost(origin)) {
        const expoOrigin = getExpoLanOrigin();
        if (expoOrigin) {
          origin = expoOrigin;
        } else {
          throw new Error(
            "Backend resolved to localhost. Set EXPO_PUBLIC_API_URL to your computer LAN IP (example: http://192.168.x.x:5000).",
          );
        }
      }

      const redirectUrl = Linking.createURL("oauth-callback");
      const googleAuthUrl = `${origin}/api/oauth/login/google?redirect_uri=${encodeURIComponent(redirectUrl)}`;

      console.log("[Google OAuth] origin:", origin);
      console.log("[Google OAuth] redirectUrl:", redirectUrl);
      console.log("[Google OAuth] authUrl:", googleAuthUrl);

      const result = await WebBrowser.openAuthSessionAsync(
        googleAuthUrl,
        redirectUrl,
      );

      if (result.type === "success" && result.url) {
        // Extract query parameters from redirect URL
        const queryParams = Linking.parse(result.url).queryParams ?? {};
        const authStatus =
          typeof queryParams.auth === "string" ? queryParams.auth : null;
        const sid =
          typeof queryParams.sid === "string" ? queryParams.sid : null;
        const errParam =
          typeof queryParams.error === "string" ? queryParams.error : null;

        if (errParam || authStatus === "error") {
          setError(errParam || t("auth", "signInFailed"));
          return;
        }

        if (sid) {
          await SecureStore.setItemAsync("sid", sid);
        }

        // Hydrate or fetch current session user
        const res = await apiClient.get("/users/session-user");
        if (res.data) {
          if (!res.data.isGuest && !res.data.isVerified) {
            await handleUnverifiedUser(false, res.data.email);
            return;
          }
          useAuthStore.getState().setUser(res.data);
          handleSuccess();
        } else {
          setError(t("auth", "signInFailed"));
        }
      }
    } catch (e: any) {
      console.error("Google OAuth error:", e);
      setError(getApiErrorMessage(e, t("auth", "signInFailed")));
    } finally {
      setIsLoading(false);
    }
  };

  const switchPanel = (next: Panel) => {
    setError(null);
    setResendMessage(null);
    setShowVerificationActions(false);
    setRecoveryMode(null);
    setRecoveryMessage(null);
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
              <Image
                source={require("@/assets/images/logo.png")}
                style={{
                  width: isPortrait ? 56 : 84,
                  height: isPortrait ? 56 : 84,
                }}
                contentFit="contain"
              />
              <Text
                className={`${isPortrait ? "text-xl" : "text-2xl"} font-bold text-white text-center`}
              >
                JokerClash
              </Text>
              <Text
                className={`${isPortrait ? "text-xs leading-4" : "text-sm leading-5"} text-gray-400 text-center`}
              >
                {taglineLabel}
              </Text>
            </View>

            {/* Right auth panel */}
            <KeyboardAvoidingView
              className="flex-1"
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              keyboardVerticalOffset={
                Platform.OS === "ios" ? insets.top + 8 : 0
              }
            >
              <ScrollView
                ref={scrollRef}
                contentContainerStyle={{
                  flexGrow: 1,
                  justifyContent: isPortrait ? "flex-start" : "center",
                  paddingHorizontal: isPortrait ? 20 : 40,
                  paddingTop: isPortrait ? 20 : 72,
                  paddingBottom: Math.max(
                    isPortrait ? 24 : 32,
                    keyboardHeight > 0 ? keyboardHeight + 140 : 0,
                  ),
                }}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode={
                  Platform.OS === "ios" ? "interactive" : "on-drag"
                }
                automaticallyAdjustKeyboardInsets
              >
                <View key={panel}>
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
                            ? signInLabel
                            : p === "signup"
                              ? signUpLabel
                              : guestLabel}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {error && (
                    <View
                      className="relative bg-red-900/50 border border-red-700 rounded-lg px-4 py-3 mb-4"
                      style={
                        isPortrait
                          ? {
                              width: "100%",
                              maxWidth: 384,
                              alignSelf: "center",
                            }
                          : undefined
                      }
                    >
                      <TouchableOpacity
                        onPress={() => {
                          setError(null);
                          router.replace("/auth" as any);
                        }}
                        className="absolute right-2 top-2 z-10 h-7 w-7 items-center justify-center rounded-full bg-red-950/70"
                        accessibilityRole="button"
                        accessibilityLabel={closeLabel}
                      >
                        <MaterialCommunityIcons
                          name="close"
                          size={16}
                          color="#fecaca"
                        />
                      </TouchableOpacity>
                      <Text className="text-red-300 text-sm">{error}</Text>
                      {showVerificationActions && pendingVerificationEmail && (
                        <>
                          <TouchableOpacity
                            onPress={handleResendVerificationEmail}
                            disabled={isResendingVerification}
                            className="mt-3 self-start rounded-lg border border-red-500 px-3 py-2"
                          >
                            {isResendingVerification ? (
                              <ActivityIndicator color="#fca5a5" size="small" />
                            ) : (
                              <Text className="text-sm font-semibold text-red-200">
                                {resendVerificationEmailLabel}
                              </Text>
                            )}
                          </TouchableOpacity>
                          {resendMessage && (
                            <Text className="mt-2 text-xs text-red-100">
                              {resendMessage}
                            </Text>
                          )}
                        </>
                      )}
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
                        {welcomeLabel}
                      </Text>
                      <TextInput
                        className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
                        placeholder={usernameLabel}
                        placeholderTextColor="#6b7280"
                        value={siUsername}
                        onChangeText={setSiUsername}
                        autoCapitalize="none"
                        autoCorrect={false}
                      />
                      <View className="relative">
                        <TextInput
                          className="bg-gray-800 text-white rounded-xl px-4 py-3 pr-16 text-base"
                          placeholder={passwordLabel}
                          placeholderTextColor="#6b7280"
                          value={siPassword}
                          onChangeText={setSiPassword}
                          secureTextEntry={!siPasswordVisible}
                        />
                        <TouchableOpacity
                          onPress={() => setSiPasswordVisible((prev) => !prev)}
                          className="absolute right-3 top-1/2 -translate-y-1/2"
                        >
                          <MaterialCommunityIcons
                            name={
                              siPasswordVisible
                                ? "eye-off-outline"
                                : "eye-outline"
                            }
                            size={20}
                            color="#60a5fa"
                          />
                        </TouchableOpacity>
                      </View>

                      <View className="flex-row items-center justify-between">
                        <TouchableOpacity
                          onPress={() => {
                            setError(null);
                            setRecoveryMessage(null);
                            setRecoveryMode((prev) =>
                              prev === "username" ? null : "username",
                            );
                          }}
                        >
                          <Text className="text-xs font-medium text-primary-400">
                            {forgotUsernameLabel}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => {
                            setError(null);
                            setRecoveryMessage(null);
                            setRecoveryMode((prev) =>
                              prev === "password" ? null : "password",
                            );
                          }}
                        >
                          <Text className="text-xs font-medium text-primary-400">
                            {forgotPasswordLabel}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {recoveryMode && (
                        <View className="gap-2 rounded-xl border border-gray-700 bg-gray-900/80 p-3">
                          <Text className="text-xs text-gray-300">
                            {recoveryMode === "password"
                              ? recoveryPasswordHintLabel
                              : recoveryUsernameHintLabel}
                          </Text>
                          <TextInput
                            className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
                            placeholder={emailLabel}
                            placeholderTextColor="#6b7280"
                            value={recoveryEmail}
                            onChangeText={setRecoveryEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                          />
                          <View className="flex-row gap-2">
                            <TouchableOpacity
                              onPress={handleRecoveryRequest}
                              disabled={isLoading}
                              className="flex-1 items-center rounded-lg bg-primary-500 py-2.5"
                            >
                              {isLoading ? (
                                <ActivityIndicator
                                  color="#111827"
                                  size="small"
                                />
                              ) : (
                                <Text className="text-sm font-semibold text-gray-950">
                                  {recoverySendEmailLabel}
                                </Text>
                              )}
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={() => {
                                setRecoveryMode(null);
                                setRecoveryMessage(null);
                              }}
                              className="flex-1 items-center rounded-lg border border-gray-600 py-2.5"
                            >
                              <Text className="text-sm font-semibold text-gray-300">
                                {recoveryCancelLabel}
                              </Text>
                            </TouchableOpacity>
                          </View>
                          {recoveryMessage && (
                            <Text className="text-xs text-green-300">
                              {recoveryMessage}
                            </Text>
                          )}
                        </View>
                      )}

                      <TouchableOpacity
                        onPress={handleSignIn}
                        disabled={isLoading}
                        className="bg-primary-500 rounded-xl py-3 items-center mt-2"
                      >
                        {isLoading ? (
                          <ActivityIndicator color="#111827" />
                        ) : (
                          <Text className="text-gray-950 font-bold text-base">
                            {signInLabel}
                          </Text>
                        )}
                      </TouchableOpacity>

                      {/* Divider */}
                      <View className="flex-row items-center my-2">
                        <View className="flex-1 h-[1px] bg-gray-800" />
                        <Text className="text-gray-500 text-xs px-3 font-semibold uppercase">
                          OR
                        </Text>
                        <View className="flex-1 h-[1px] bg-gray-800" />
                      </View>

                      {/* Google Sign-In button */}
                      <TouchableOpacity
                        onPress={handleGoogleLogin}
                        disabled={isLoading}
                        className="bg-gray-800 border border-gray-700 rounded-xl py-3 flex-row items-center justify-center gap-3"
                      >
                        <GoogleIcon width={20} height={20} />
                        <Text className="text-white font-semibold text-base">
                          {googleSignInLabel}
                        </Text>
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
                        {createAccountLabel}
                      </Text>
                      <TextInput
                        className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
                        placeholder={`${firstNameLabel} (optional)`}
                        placeholderTextColor="#6b7280"
                        value={suFirstName}
                        onChangeText={setSuFirstName}
                        autoCapitalize="words"
                      />
                      <TextInput
                        className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
                        placeholder={`${lastNameLabel} (optional)`}
                        placeholderTextColor="#6b7280"
                        value={suLastName}
                        onChangeText={setSuLastName}
                        autoCapitalize="words"
                      />
                      <TextInput
                        className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
                        placeholder={usernameLabel}
                        placeholderTextColor="#6b7280"
                        value={suUsername}
                        onChangeText={setSuUsername}
                        autoCapitalize="none"
                        autoCorrect={false}
                      />
                      <TextInput
                        className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
                        placeholder={emailLabel}
                        placeholderTextColor="#6b7280"
                        value={suEmail}
                        onChangeText={setSuEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                      />

                      <View className="gap-2">
                        <Text className="text-gray-300 text-sm font-medium">
                          Choose Avatar
                        </Text>
                        <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={{
                            gap: 10,
                            paddingVertical: 2,
                          }}
                        >
                          {avatarStatus === "loading" ? (
                            <View className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3">
                              <Text className="text-gray-400 text-sm">
                                Loading avatars...
                              </Text>
                            </View>
                          ) : (
                            avatars.map((avatar) => {
                              const avatarUrl = avatar.url.startsWith("http")
                                ? avatar.url
                                : `${process.env.EXPO_PUBLIC_API_URL}${avatar.url}`;
                              const isSelected = suAvatar === avatar.url;

                              return (
                                <TouchableOpacity
                                  key={avatar._id}
                                  onPress={() => setSuAvatar(avatar.url)}
                                  className={`border-2 rounded-xl ${isSelected ? "border-primary-500" : "border-gray-700"}`}
                                >
                                  <Image
                                    source={{ uri: avatarUrl }}
                                    style={{
                                      width: 56,
                                      height: 56,
                                      borderRadius: 10,
                                    }}
                                    contentFit="cover"
                                  />
                                </TouchableOpacity>
                              );
                            })
                          )}
                        </ScrollView>
                      </View>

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
                      <View onLayout={handleSignupFieldLayout}>
                        <View className="relative">
                          <TextInput
                            className="bg-gray-800 text-white rounded-xl px-4 py-3 pr-16 text-base"
                            placeholder={passwordLabel}
                            placeholderTextColor="#6b7280"
                            value={suPassword}
                            onChangeText={setSuPassword}
                            onFocus={handleSignupPasswordFocus}
                            secureTextEntry={!suPasswordVisible}
                          />
                          <TouchableOpacity
                            onPress={() =>
                              setSuPasswordVisible((prev) => !prev)
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2"
                          >
                            <MaterialCommunityIcons
                              name={
                                suPasswordVisible
                                  ? "eye-off-outline"
                                  : "eye-outline"
                              }
                              size={20}
                              color="#60a5fa"
                            />
                          </TouchableOpacity>
                        </View>
                      </View>
                      <View
                        className="relative"
                        onLayout={handleSignupConfirmFieldLayout}
                      >
                        <TextInput
                          className="bg-gray-800 text-white rounded-xl px-4 py-3 pr-16 text-base"
                          placeholder={confirmPasswordLabel}
                          placeholderTextColor="#6b7280"
                          value={suConfirmPassword}
                          onChangeText={setSuConfirmPassword}
                          onFocus={handleSignupConfirmPasswordFocus}
                          secureTextEntry={!suConfirmPasswordVisible}
                        />
                        <TouchableOpacity
                          onPress={() =>
                            setSuConfirmPasswordVisible((prev) => !prev)
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2"
                        >
                          <MaterialCommunityIcons
                            name={
                              suConfirmPasswordVisible
                                ? "eye-off-outline"
                                : "eye-outline"
                            }
                            size={20}
                            color="#60a5fa"
                          />
                        </TouchableOpacity>
                      </View>
                      <TouchableOpacity
                        onPress={handleSignUp}
                        disabled={isLoading}
                        className="bg-primary-500 rounded-xl py-3 items-center mt-2"
                      >
                        {isLoading ? (
                          <ActivityIndicator color="#111827" />
                        ) : (
                          <Text className="text-gray-950 font-bold text-base">
                            {createAccountButtonLabel}
                          </Text>
                        )}
                      </TouchableOpacity>

                      {/* Divider */}
                      <View className="flex-row items-center my-2">
                        <View className="flex-1 h-[1px] bg-gray-800" />
                        <Text className="text-gray-500 text-xs px-3 font-semibold uppercase">
                          OR
                        </Text>
                        <View className="flex-1 h-[1px] bg-gray-800" />
                      </View>

                      {/* Google Sign-In button */}
                      <TouchableOpacity
                        onPress={handleGoogleLogin}
                        disabled={isLoading}
                        className="bg-gray-800 border border-gray-700 rounded-xl py-3 flex-row items-center justify-center gap-3"
                      >
                        <GoogleIcon width={20} height={20} />
                        <Text className="text-white font-semibold text-base">
                          {googleSignInLabel}
                        </Text>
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
                        {playGuestLabel}
                      </Text>
                      <Text className="text-gray-400 text-sm leading-5">
                        {guestDescriptionLabel}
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
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
