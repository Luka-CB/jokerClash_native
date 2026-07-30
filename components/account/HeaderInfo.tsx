import { View, Text, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import { useUserStatsStore } from "@/store/userStatsStore";
import { useAvatarStore } from "@/store/avatarStore";
import { useChangeUsernameStore } from "@/store/changeUsernameStore";
import { useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";

const API_URL = process.env.EXPO_PUBLIC_API_URL;
const defaultAvatar = require("../../assets/images/default-avatar.jpeg");

interface HeaderInfoProps {
  avatar: string;
  firstName: string;
  lastName: string;
  username: string;
  originalUsername: string;
  email: string;
  isVerified: boolean;
  createdAt: string;
  provider: "local" | "google";
}

function timeAgo(
  date: string,
  t: (
    section: string,
    key: string,
    params?: Record<string, string | number>,
  ) => string,
): string {
  const now = new Date();
  const then = new Date(date);
  const seconds = Math.floor((now.getTime() - then.getTime()) / 1000);

  if (seconds < 60) return t("accountScreen", "header.justNow");
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60)
    return t("accountScreen", "header.minutesAgo", { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24)
    return t("accountScreen", "header.hoursAgo", { count: hours });
  const days = Math.floor(hours / 24);
  if (days < 30) return t("accountScreen", "header.daysAgo", { count: days });
  const months = Math.floor(days / 30);
  if (months < 12)
    return t("accountScreen", "header.monthsAgo", { count: months });
  const years = Math.floor(months / 12);
  return t("accountScreen", "header.yearsAgo", { count: years });
}

const levelMap: Record<string, { key: string; color: string }> = {
  novice: { key: "header.levels.novice", color: "text-gray-400" },
  amateur: { key: "header.levels.amateur", color: "text-blue-400" },
  competent: { key: "header.levels.competent", color: "text-green-400" },
  promising: { key: "header.levels.promising", color: "text-yellow-400" },
  professional: { key: "header.levels.professional", color: "text-orange-400" },
  diabolical: { key: "header.levels.diabolical", color: "text-red-400" },
  legend: { key: "header.levels.legend", color: "text-purple-400" },
  joker: { key: "header.levels.joker", color: "text-primary-400" },
};

export function HeaderInfo({
  avatar,
  firstName,
  lastName,
  username,
  originalUsername,
  email,
  isVerified,
  createdAt,
  provider,
}: HeaderInfoProps) {
  const { stats, fetchStats } = useUserStatsStore();
  const { toggleAvatarGallery } = useAvatarStore();
  const { toggleChangeUsername } = useChangeUsernameStore();
  const { t } = useLanguage();

  useEffect(() => {
    if (!stats) {
      fetchStats();
    }
  }, [stats, fetchStats]);

  const avatarUri = avatar
    ? avatar.includes("default-avatar.jpeg")
      ? null
      : avatar.startsWith("http")
        ? avatar
        : `${API_URL}${avatar}`
    : null;

  const displayName =
    firstName && lastName
      ? `${firstName} ${lastName}`
      : originalUsername || t("accountScreen", "header.user");

  const levelInfo = levelMap[stats?.level || "novice"];

  return (
    <View className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
      <View className="flex-row gap-6">
        {/* Avatar with edit button */}
        <TouchableOpacity onPress={toggleAvatarGallery} activeOpacity={0.7}>
          <View className="relative">
            <Image
              source={avatarUri ? { uri: avatarUri } : defaultAvatar}
              style={{ width: 96, height: 96, borderRadius: 48 }}
              contentFit="cover"
            />
            {/* Level badge */}
            <View className="absolute -bottom-2 -right-2 bg-gray-950 rounded-full px-2 py-1 border border-gray-700">
              <Text className={`text-xs font-bold ${levelInfo.color}`}>
                {t("accountScreen", levelInfo.key)}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Info */}
        <View className="flex-1 gap-2">
          <View className="flex-row items-center gap-2 flex-wrap">
            <Text className="text-white text-xl font-bold">{displayName}</Text>
            {isVerified && (
              <View className="bg-green-900/50 rounded-full px-2 py-0.5">
                <Text className="text-green-400 text-xs">
                  {t("accountScreen", "header.verified")}
                </Text>
              </View>
            )}
            {!isVerified && (
              <View className="bg-gray-700/50 rounded-full px-2 py-0.5">
                <Text className="text-gray-400 text-xs">
                  {t("accountScreen", "header.notVerified")}
                </Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            onPress={() => toggleChangeUsername(true)}
            activeOpacity={0.7}
            className="flex-row items-center gap-2"
          >
            <Text className="text-gray-400 text-base">@{username}</Text>
            <Text className="text-primary-400 text-xs">
              {t("accountScreen", "header.edit")}
            </Text>
          </TouchableOpacity>

          <Text className="text-gray-500 text-sm">
            {t("accountScreen", "header.joined")} {timeAgo(createdAt, t)}
          </Text>

          <View className="flex-row items-center gap-2">
            <Text className="text-gray-400 text-sm">{email}</Text>
            {provider === "google" && (
              <View className="bg-gray-700/50 rounded px-1.5 py-0.5">
                <Text className="text-gray-400 text-xs">
                  {t("accountScreen", "header.google")}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}
