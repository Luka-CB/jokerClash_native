import {
  View,
  Text,
  Pressable,
  ScrollView,
  useWindowDimensions,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useLanguage } from "@/context/LanguageContext";
import { useAuthStore } from "@/store/authStore";
import { useCommunitySubscription } from "@/hooks/useCommunitySubscription";

interface Props {
  onCreateRoom: () => void;
  onSubscribe: () => void;
}

export default function EmptyLobby({ onCreateRoom, onSubscribe }: Props) {
  const { t } = useLanguage();
  const user = useAuthStore((s) => s.user);

  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const { requested, confirmed, ready } = useCommunitySubscription();

  return (
    <ScrollView
      className="flex-1"
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
      }}
    >
      <View className="items-center gap-3 w-full" style={{ maxWidth: 520 }}>
        <Text style={{ fontSize: isLandscape ? 38 : 60 }}>🃏</Text>

        <Text className="text-white text-xl font-bold text-center">
          {t("community", "emptyTitle")}
        </Text>

        <Text className="text-gray-400 text-sm text-center leading-5">
          {t("community", "emptyDescription")}
        </Text>

        <View
          className="items-center justify-center gap-3 mt-2"
          style={{
            flexDirection: isLandscape ? "row" : "column",
            flexWrap: "wrap",
          }}
        >
          {user && !user.isGuest && (
            <Pressable
              onPress={onCreateRoom}
              className="bg-primary-500 rounded-xl px-5 py-3"
            >
              <Text className="text-gray-950 font-bold">
                + {t("navigation", "createRoom")}
              </Text>
            </Pressable>
          )}

          {ready && !requested && !confirmed && (
            <Pressable
              onPress={onSubscribe}
              className="border border-primary-500 rounded-xl px-5 py-3 flex-row items-center gap-2"
            >
              <Ionicons
                name="notifications-outline"
                size={18}
                color="#86cbaa"
              />

              <Text className="text-primary-500 font-bold">
                {t("community", "notify")}
              </Text>
            </Pressable>
          )}
        </View>

        {ready && (requested || confirmed) && (
          <View className="items-center gap-2 mt-2">
            <Ionicons name={confirmed ? "checkmark-circle-outline" : "mail-outline"} size={26} color="#86cbaa" />

            <Text className="text-gray-400 text-sm text-center">
              {t("community", confirmed ? "confirmed" : "requested")}
            </Text>

            <Pressable onPress={onSubscribe} className="px-3 py-2">
              <Text className="text-primary-500 text-sm">
                {t("community", "anotherEmail")}
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
