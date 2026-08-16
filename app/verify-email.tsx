import { useEffect, useState } from "react";
import { View, ActivityIndicator, Text, TouchableOpacity } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as SecureStore from "expo-secure-store";
import apiClient from "@/utils/axios";
import { UserData, useAuthStore } from "@/store/authStore";

type VerificationState = "verifying" | "success" | "error";

export default function VerifyEmailScreen() {
  const params = useLocalSearchParams<{ token?: string }>();
  const [status, setStatus] = useState<VerificationState>("verifying");
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    const verify = async () => {
      const token = typeof params.token === "string" ? params.token : "";

      if (!token) {
        setStatus("error");
        setMessage("Verification link is missing a token.");
        return;
      }

      try {
        const response = await apiClient.put<{
          success: boolean;
          data?: UserData;
          sessionId?: string;
        }>(`/emails/verify?token=${encodeURIComponent(token)}`);

        if (response.data.sessionId) {
          await SecureStore.setItemAsync("sid", response.data.sessionId);
        }

        if (response.data.data?.isVerified) {
          useAuthStore.getState().setUser(response.data.data);
          setStatus("success");
          setMessage("Your email has been verified. Signing you in...");
          return;
        }

        try {
          const sessionResponse = await apiClient.get("/users/session-user");

          if (sessionResponse?.data?.isVerified) {
            useAuthStore.getState().setUser(sessionResponse.data);
            setStatus("success");
            setMessage("Your email has been verified. Signing you in...");
            return;
          }
        } catch {
          // Ignore missing session and fall back to sign-in.
        }

        useAuthStore.getState().setUser(null);
        setStatus("success");
        setMessage("Your email has been verified. Please sign in.");
      } catch (error: any) {
        setStatus("error");
        setMessage(
          error?.response?.data?.message ||
            error?.response?.data?.error?.message ||
            "Verification link is invalid or expired.",
        );
      }
    };

    void verify();
  }, [params.token]);

  useEffect(() => {
    if (status !== "success") return;

    const timer = setTimeout(() => {
      if (message.includes("Signing you in")) {
        router.replace("/(main)/" as any);
        return;
      }

      router.replace("/auth" as any);
    }, 1500);

    return () => clearTimeout(timer);
  }, [message, status]);

  return (
    <View className="flex-1 items-center justify-center bg-gray-950 px-6">
      {status === "verifying" ? (
        <>
          <ActivityIndicator size="large" color="#7fcfa8" />
          <Text className="mt-4 text-center text-base text-gray-200">
            {message}
          </Text>
        </>
      ) : (
        <>
          <Text
            className={`text-center text-lg font-semibold ${
              status === "success" ? "text-green-300" : "text-red-300"
            }`}
          >
            {message}
          </Text>
          <TouchableOpacity
            onPress={() =>
              router.replace(
                (message.includes("Signing you in")
                  ? "/(main)/"
                  : "/auth") as any,
              )
            }
            className="mt-6 rounded-xl bg-primary-500 px-5 py-3"
          >
            <Text className="text-base font-bold text-gray-950">
              {message.includes("Signing you in")
                ? "Continue"
                : "Go to sign in"}
            </Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}
