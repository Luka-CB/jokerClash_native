import { useEffect, useState } from "react";
import {
  View,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import apiClient from "@/utils/axios";

type FlowState = "loading" | "form" | "success" | "error";

export default function ChangePasswordScreen() {
  const params = useLocalSearchParams<{ token?: string }>();
  const [state, setState] = useState<FlowState>("loading");
  const [message, setMessage] = useState("Checking reset link...");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const token = typeof params.token === "string" ? params.token : "";

  useEffect(() => {
    if (!token) {
      setState("error");
      setMessage("Password reset link is missing a token.");
      return;
    }

    setState("form");
  }, [token]);

  const handleSubmit = async () => {
    if (!password.trim() || !confirmPassword.trim()) {
      setState("error");
      setMessage("Please fill in both password fields.");
      return;
    }

    if (password.length < 6) {
      setState("error");
      setMessage("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setState("error");
      setMessage("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      await apiClient.put("/auth/change-password", {
        token,
        password: password.trim(),
      });

      setState("success");
      setMessage("Password changed successfully. Please sign in.");

      setTimeout(() => {
        router.replace("/auth" as any);
      }, 1200);
    } catch (error: any) {
      setState("error");
      setMessage(
        error?.response?.data?.message ||
          error?.response?.data?.error?.message ||
          "Could not change password. Link may be expired.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View className="flex-1 bg-gray-950 px-6 py-10">
      <View className="mx-auto w-full max-w-md flex-1 justify-center gap-4">
        {state === "loading" ? (
          <>
            <ActivityIndicator size="large" color="#7fcfa8" />
            <Text className="text-center text-gray-200">{message}</Text>
          </>
        ) : null}

        {state === "form" ? (
          <>
            <Text className="text-center text-2xl font-bold text-white">
              Reset password
            </Text>
            <Text className="text-center text-sm text-gray-400">
              Enter your new password below.
            </Text>
            <TextInput
              className="mt-3 rounded-xl bg-gray-800 px-4 py-3 text-white"
              placeholder="New password"
              placeholderTextColor="#6b7280"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
            />
            <TextInput
              className="rounded-xl bg-gray-800 px-4 py-3 text-white"
              placeholder="Confirm new password"
              placeholderTextColor="#6b7280"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              className="mt-2 items-center rounded-xl bg-primary-500 py-3"
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#111827" />
              ) : (
                <Text className="text-base font-bold text-gray-950">
                  Change password
                </Text>
              )}
            </TouchableOpacity>
          </>
        ) : null}

        {state === "error" ? (
          <>
            <Text className="text-center text-base text-red-300">
              {message}
            </Text>
            <TouchableOpacity
              className="mt-2 items-center rounded-xl border border-gray-600 py-3"
              onPress={() => router.replace("/auth" as any)}
            >
              <Text className="text-sm font-semibold text-gray-300">
                Go to sign in
              </Text>
            </TouchableOpacity>
          </>
        ) : null}

        {state === "success" ? (
          <Text className="text-center text-base text-green-300">
            {message}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
