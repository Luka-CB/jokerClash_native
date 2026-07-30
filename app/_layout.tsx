import { Stack, usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import * as ScreenOrientation from "expo-screen-orientation";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useAuthStore } from "@/store/authStore";
import { LanguageProvider } from "@/context/LanguageContext";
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
      </GestureHandlerRootView>
    </LanguageProvider>
  );
}

function LoadingScreen() {
  return (
    <LanguageProvider>
      <View className="flex-1 items-center justify-center bg-gray-950">
        <StatusBar hidden />
        <ActivityIndicator size="large" color="#7fcfa8" />
      </View>
    </LanguageProvider>
  );
}
