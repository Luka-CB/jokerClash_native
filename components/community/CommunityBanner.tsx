import { View, Text, Pressable, useWindowDimensions } from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useLanguage } from "@/context/LanguageContext";
import { useCommunityStore } from "@/store/communityStore";
import { useCommunitySubscription } from "@/hooks/useCommunitySubscription";

interface Props {
  onSubscribe: () => void;
}

export default function CommunityBanner({ onSubscribe }: Props) {
  const { t } = useLanguage();
  const { width, height } = useWindowDimensions();

  const isLandscape = width > height;

  const dismissBanner = useCommunityStore((s) => s.dismissBanner);

  const { showBanner } = useCommunitySubscription();

  if (!showBanner) return null;

  return (
    <View
      className="mx-3 mt-3 mb-1 rounded-xl border border-gray-700 bg-gray-900 p-3"
      style={{
        flexDirection: isLandscape ? "row" : "column",
        alignItems: isLandscape ? "center" : "stretch",
        gap: 10,
      }}
    >
      <View
        className="flex-row items-start gap-3"
        style={{
          flex: isLandscape ? 1 : undefined,
          flexShrink: 0,
        }}
      >
        <Ionicons name="notifications-outline" size={24} color="#86cbaa" />

        <View className="flex-1">
          <Text className="text-primary-500 font-bold text-base">
            {t("community", "bannerTitle")}
          </Text>

          <Text className="text-gray-400 text-sm mt-1">
            {t("community", isLandscape ? "bannerShort" : "bannerDescription")}
          </Text>
        </View>

        {!isLandscape && (
          <Pressable
            onPress={dismissBanner}
            accessibilityRole="button"
            accessibilityLabel={t("community", "dismiss")}
            hitSlop={10}
          >
            <Ionicons name="close" size={22} color="#9ca3af" />
          </Pressable>
        )}
      </View>

      <Pressable
        onPress={onSubscribe}
        accessibilityRole="button"
        className="bg-primary-500 rounded-lg px-4 py-3 items-center justify-center"
      >
        <Text className="text-gray-950 font-bold">
          {t("community", "notify")}
        </Text>
      </Pressable>

      {isLandscape && (
        <Pressable
          onPress={dismissBanner}
          accessibilityRole="button"
          accessibilityLabel={t("community", "dismiss")}
          hitSlop={10}
        >
          <Ionicons name="close" size={22} color="#9ca3af" />
        </Pressable>
      )}
    </View>
  );
}
