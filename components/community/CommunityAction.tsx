import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useLanguage } from "@/context/LanguageContext";
import { useCommunityStore } from "@/store/communityStore";
import {
  verifyCommunity,
  unsubscribeCommunity,
  getCommunityErrorCode,
} from "@/utils/communityApi";

type Action = "verify" | "unsubscribe";
export default function CommunityAction({ action }: { action: Action }) {
  const { token } = useLocalSearchParams<{ token?: string }>();
  return (
    <ActionContent
      key={typeof token === "string" ? token : "invalid"}
      action={action}
      token={typeof token === "string" ? token : ""}
    />
  );
}
function ActionContent({ action, token }: { action: Action; token: string }) {
  const { t } = useLanguage();
  const hydrated = useCommunityStore((s) => s.hydrated);
  const valid = /^[a-f0-9]{64}$/.test(token);
  const [status, setStatus] = useState<
    "ready" | "loading" | "success" | "error"
  >(valid ? "ready" : "error");
  const [error, setError] = useState(valid ? "" : "COMMUNITY_INVALID_TOKEN");
  const busy = useRef(false);
  const retry =
    error === "COMMUNITY_RATE_LIMITED" ||
    error === "COMMUNITY_TEMPORARILY_UNAVAILABLE";
  async function submit() {
    if (!valid || !hydrated || busy.current || status === "success") return;
    busy.current = true;
    setStatus("loading");
    try {
      const result = await (action === "verify"
        ? verifyCommunity(token)
        : unsubscribeCommunity(token));
      if (!result.success) {
        setError(result.code);
        setStatus("error");
        return;
      }
      const store = useCommunityStore.getState();
      if (action === "verify") store.markConfirmed();
      else store.resetCommunityState();
      setStatus("success");
    } catch (err) {
      setError(getCommunityErrorCode(err));
      setStatus("error");
    } finally {
      busy.current = false;
    }
  }
  return (
    <SafeAreaView className="flex-1 bg-gray-950">
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 24,
        }}
      >
        <View className="w-full items-center gap-4" style={{ maxWidth: 480 }}>
          <Ionicons
            name={
              status === "success"
                ? "checkmark-circle-outline"
                : status === "error"
                  ? "alert-circle-outline"
                  : "mail-outline"
            }
            size={56}
            color="#86cbaa"
          />
          <Text className="text-white text-xl font-bold text-center">
            {t("community", action + "Title")}
          </Text>
          <Text
            accessibilityLiveRegion="polite"
            className="text-gray-300 text-center leading-6"
          >
            {t(
              "community",
              status === "success"
                ? action + "Success"
                : status === "error"
                  ? error === "COMMUNITY_INVALID_TOKEN"
                    ? "invalidToken"
                    : error === "COMMUNITY_RATE_LIMITED"
                      ? "rateLimited"
                      : "unavailable"
                  : action + "Description",
            )}
          </Text>
          {(status === "ready" ||
            status === "loading" ||
            (status === "error" && retry)) && (
            <Pressable
              accessibilityRole="button"
              disabled={!hydrated || status === "loading"}
              onPress={submit}
              className="bg-primary-500 rounded-xl px-6 py-3 w-full items-center"
              style={{ opacity: !hydrated || status === "loading" ? 0.5 : 1 }}
            >
              {status === "loading" ? (
                <ActivityIndicator color="#050914" />
              ) : (
                <Text className="text-gray-950 font-bold">
                  {t(
                    "community",
                    status === "error" ? "retry" : action + "Button",
                  )}
                </Text>
              )}
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            disabled={status === "loading"}
            onPress={() => router.replace("/")}
            className="p-3"
          >
            <Text className="text-primary-500">
              {t("community", "backHome")}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
