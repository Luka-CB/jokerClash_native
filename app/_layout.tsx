import { Stack, usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";
import {
  AppState,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Easing,
} from "react-native";
import { Image } from "expo-image";
import * as ScreenOrientation from "expo-screen-orientation";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useAuthStore } from "@/store/authStore";
import { soundManager } from "@/utils/sounds";
import { LanguageProvider } from "@/context/LanguageContext";
import GetMoreModal from "@/components/jCoinst/GetMoreModal";
import "@/global.css";

export default function RootLayout() {
  const hydrate = useAuthStore((s) => s.hydrate);
  const isLoading = useAuthStore((s) => s.isLoading);
  const pathname = usePathname();

  // Restore the persisted session (incl. guests) on every app start / reload.
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    soundManager.setAppActive(AppState.currentState === "active");
    const subscription = AppState.addEventListener("change", (state) => {
      soundManager.setAppActive(state === "active");
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const isGameRoute = pathname.startsWith("/game/");
    ScreenOrientation.lockAsync(
      isGameRoute
        ? ScreenOrientation.OrientationLock.LANDSCAPE
        : ScreenOrientation.OrientationLock.DEFAULT,
    ).catch(() => {});
  }, [pathname]);

  // With edgeToEdgeEnabled on Android, the status bar is hidden via
  // WindowInsetsControllerCompat in MainActivity.kt. The declarative
  // <StatusBar hidden /> below keeps it hidden after JS re-renders.

  // Block all routes until hydration finishes so screens never render with a
  // missing/partial user (which caused guests to lose their name on reload).
  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <LanguageProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar hidden />
        <Stack screenOptions={{ headerShown: false, statusBarHidden: true }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="auth" />
          <Stack.Screen name="oauth-callback" />
          <Stack.Screen name="verify-email" />
          <Stack.Screen name="change-password" />
          <Stack.Screen
            name="game/[id]"
            options={{
              headerShown: false,
              statusBarHidden: true,
              animation: "slide_from_bottom",
            }}
          />
          <Stack.Screen
            name="(main)"
            options={{ headerShown: false, statusBarHidden: true }}
          />
        </Stack>
        <GetMoreModal />
      </GestureHandlerRootView>
    </LanguageProvider>
  );
}

function LoadingScreen() {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1300,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1300,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [pulse]);

  const scale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.08],
  });
  const glowOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.22, 0.45],
  });

  return (
    <LanguageProvider>
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: "#052e16" }}
      >
        <StatusBar hidden />

        {/* Soft decorative glows for depth */}
        <Animated.View
          pointerEvents="none"
          style={[styles.glow, styles.glowTop, { opacity: glowOpacity }]}
        />
        <Animated.View
          pointerEvents="none"
          style={[styles.glow, styles.glowBottom, { opacity: glowOpacity }]}
        />

        <Animated.View style={{ transform: [{ scale }] }}>
          <Image
            source={require("@/assets/images/logo.png")}
            style={{ width: 130, height: 130 }}
            contentFit="contain"
            transition={300}
          />
        </Animated.View>

        <Text
          className="text-white font-extrabold mt-6"
          style={{ fontSize: 26, letterSpacing: 3 }}
        >
          JokerClash
        </Text>

        <View className="flex-row items-center gap-2.5 mt-8">
          <ActivityIndicator size="small" color="#7fcfa8" />
          <Text
            className="font-semibold"
            style={{ color: "#7fcfa8", fontSize: 14, letterSpacing: 2 }}
          >
            Loading...
          </Text>
        </View>
      </View>
    </LanguageProvider>
  );
}

const styles = StyleSheet.create({
  glow: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "#7fcfa8",
  },
  glowTop: {
    top: -60,
    left: -60,
  },
  glowBottom: {
    bottom: -80,
    right: -60,
  },
});
