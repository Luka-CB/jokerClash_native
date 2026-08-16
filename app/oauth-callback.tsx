import { useEffect } from "react";
import { View, ActivityIndicator, Text } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as SecureStore from "expo-secure-store";
import apiClient from "@/utils/axios";
import { useAuthStore } from "@/store/authStore";

export default function OAuthCallbackScreen() {
  const params = useLocalSearchParams<{
    auth?: string;
    sid?: string;
    error?: string;
    errorCode?: string;
  }>();

  useEffect(() => {
    const finalizeOAuth = async () => {
      try {
        const auth = typeof params.auth === "string" ? params.auth : null;
        const sid = typeof params.sid === "string" ? params.sid : null;
        const error = typeof params.error === "string" ? params.error : null;
        const errorCode =
          typeof params.errorCode === "string" ? params.errorCode : null;

        if (error || auth === "error") {
          const message =
            error || "Failed to authenticate with Google. Please try again.";
          router.replace({
            pathname: "/auth",
            params: {
              oauthError: message,
              ...(errorCode ? { oauthErrorCode: errorCode } : {}),
            },
          } as any);
          return;
        }

        // If provider did not return a session id, treat this as incomplete OAuth.
        if (auth !== "success" || !sid) {
          router.replace("/auth" as any);
          return;
        }

        await SecureStore.setItemAsync("sid", sid);

        const response = await apiClient.get("/users/session-user");
        if (response?.data) {
          useAuthStore.getState().setUser(response.data);
          router.replace("/(main)/" as any);
          return;
        }

        router.replace("/auth" as any);
      } catch (err) {
        console.error("OAuth callback finalization failed:", err);
        router.replace("/auth" as any);
      }
    };

    void finalizeOAuth();
  }, [params.auth, params.error, params.errorCode, params.sid]);

  return (
    <View className="flex-1 items-center justify-center bg-gray-950">
      <ActivityIndicator size="large" color="#7fcfa8" />
      <Text className="mt-4 text-gray-300">Signing you in...</Text>
    </View>
  );
}
