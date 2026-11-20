import {
  View,
  Text,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { usePathname } from "expo-router";
import { useEffect } from "react";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuthStore } from "@/store/authStore";
import { useJCoinsStore } from "@/store/jCoinsStore";
import { useRatingStore } from "@/store/ratingStore";
import { useUserStatsStore } from "@/store/userStatsStore";
import useFilterStore from "@/store/filterStore";
import Search from "@/components/rooms/Search";
import BotIndicator from "@/components/layout/BotIndicator";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { useLanguage } from "@/context/LanguageContext";

const PAGE_TITLES: Record<string, string> = {
  "/": "lobby",
  "/account": "account",
  "/rules": "rules",
  "/terms": "terms",
  "/about": "about",
  "/privacy": "privacy",
  "/feedback": "feedback",
};

interface HeaderProps {
  onCreateRoom?: () => void;
}

export default function Header({ onCreateRoom }: HeaderProps) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { jCoins, fetchJCoins, clearJCoins, toggleGetMoreModal } =
    useJCoinsStore();
  const { rating, fetchRating, clearRating } = useRatingStore();
  const { fetchStats } = useUserStatsStore();
  const { showFilterOptions, toggleFilterOptions } = useFilterStore();
  const { t } = useLanguage();
  const { width, height } = useWindowDimensions();
  const isPortrait = height > width;

  const title = t("navigation", PAGE_TITLES[pathname] ?? "lobby");
  const canCreateRoom = user && !user.isGuest;
  const isLobby = pathname === "/";

  useEffect(() => {
    if (!user || user.isGuest) {
      clearJCoins();
      clearRating();
      return;
    }

    fetchJCoins();
    fetchRating();
    fetchStats();
  }, [
    user,
    fetchJCoins,
    fetchRating,
    fetchStats,
    clearJCoins,
    clearRating,
  ]);

  const getTrendIcon = (trend: "up" | "down" | "stable") => {
    if (trend === "up") return "▲";
    if (trend === "down") return "▼";
    return "─";
  };

  const getTrendColor = (trend: "up" | "down" | "stable") => {
    if (trend === "up") return "text-success-400";
    if (trend === "down") return "text-danger-400";
    return "text-gray-400";
  };

  if (isPortrait) {
    return (
      <View className="bg-gray-900 border-b border-gray-800 px-3 py-2 gap-2">
        {/* Row 1: Logo, Title/Page, Language, Stats */}
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <Image
              source={require("@/assets/images/logo.png")}
              style={{ width: 28, height: 28 }}
              contentFit="contain"
            />
            <Text className="text-white font-bold text-base">{title}</Text>
          </View>

          <View className="flex-row items-center gap-2">
            {/* Language Switcher */}
            <LanguageSwitcher />

            {/* Stats — only for logged-in non-guests */}
            {user && !user.isGuest && (
              <View className="flex-row items-center gap-1.5">
                {/* Rating */}
                <View className="flex-row items-center gap-1 bg-gray-800 rounded-lg px-2 py-1">
                  <MaterialCommunityIcons
                    name="star-four-points"
                    size={12}
                    color="#98fbcb"
                  />
                  <Text
                    className={`text-[10px] font-bold ${rating ? getTrendColor(rating.trend) : "text-gray-400"}`}
                  >
                    {rating ? getTrendIcon(rating.trend) : "─"}
                  </Text>
                  <Text className="text-gray-300 text-xs font-semibold">
                    {rating?.value ?? 0}
                  </Text>
                </View>

                {/* JCoins */}
                <TouchableOpacity
                  onPress={() => toggleGetMoreModal()}
                  className={`flex-row items-center gap-1 rounded-lg px-2 py-1 ${
                    jCoins && jCoins.raw < 100
                      ? "bg-warning-400/10 border border-warning-400/30"
                      : "bg-gray-800"
                  }`}
                >
                  <MaterialCommunityIcons
                    name="cash"
                    size={13}
                    color="#fbbf24"
                  />
                  <Text
                    className={`text-xs font-semibold ${
                      jCoins && jCoins.raw < 0
                        ? "text-danger-400"
                        : jCoins && jCoins.raw < 100
                          ? "text-warning-400"
                          : "text-gray-300"
                    }`}
                  >
                    {jCoins?.value ?? "0"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Row 2: Search, Bot Indicator, Filters, Create Room (Lobby controls) */}
        {isLobby && (
          <View className="flex-row items-center gap-2">
            <Search inlineInRow />
            <BotIndicator />
            <TouchableOpacity
              onPress={toggleFilterOptions}
              className={`h-9 w-9 items-center justify-center rounded-lg ${
                showFilterOptions
                  ? "bg-primary-500"
                  : "bg-gray-800 border border-gray-700"
              }`}
            >
              <MaterialCommunityIcons
                name="filter-variant"
                size={18}
                color={showFilterOptions ? "#030712" : "#d1d5db"}
              />
            </TouchableOpacity>

            {canCreateRoom && onCreateRoom && (
              <TouchableOpacity
                onPress={onCreateRoom}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={t("navigation", "createRoom")}
                className="h-9 w-9 items-center justify-center rounded-lg bg-primary-500"
              >
                <MaterialCommunityIcons name="plus" size={20} color="#030712" />
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    );
  }

  return (
    <View className="bg-gray-900 border-b border-gray-800 flex-row items-center justify-between h-14 px-5">
      {/* Logo and Page title */}
      <View className="flex-row items-center gap-3">
        <Image
          source={require("@/assets/images/logo.png")}
          style={{ width: 32, height: 32 }}
          contentFit="contain"
        />
        <Text className="text-white font-bold text-lg">{title}</Text>
      </View>

      {/* Right side */}
      <View className="flex-row items-center gap-4">
        {/* Search - only on lobby */}
        {isLobby && <Search compact={false} />}

        {/* Bot simulation indicator - only on lobby */}
        {isLobby && <BotIndicator />}

        {/* Filter toggle - only on lobby */}
        {isLobby && (
          <TouchableOpacity
            onPress={toggleFilterOptions}
            className={`items-center justify-center rounded-lg px-3 py-1.5 ${
              showFilterOptions
                ? "bg-primary-500"
                : "bg-gray-800 border border-gray-700"
            }`}
          >
            <MaterialCommunityIcons
              name="filter-variant"
              size={16}
              color={showFilterOptions ? "#030712" : "#d1d5db"}
            />
          </TouchableOpacity>
        )}

        {canCreateRoom && onCreateRoom && isLobby && (
          <TouchableOpacity
            onPress={onCreateRoom}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={t("navigation", "createRoom")}
            className="h-9 w-9 items-center justify-center rounded-lg bg-primary-500"
          >
            <MaterialCommunityIcons name="plus" size={21} color="#030712" />
          </TouchableOpacity>
        )}

        {/* Stats — only for logged-in non-guests */}
        {user && !user.isGuest && (
          <View className="flex-row items-center gap-4">
            {/* Rating */}
            <View className="flex-row items-center gap-1.5 bg-gray-800 rounded-lg px-3 py-1.5">
              <Text
                className={`text-xs font-bold ${rating ? getTrendColor(rating.trend) : "text-gray-400"}`}
              >
                {rating ? getTrendIcon(rating.trend) : "─"}
              </Text>
              <Text className="text-gray-300 text-sm font-semibold">
                {rating?.value ?? 0}
              </Text>
            </View>

            {/* JCoins */}
            <TouchableOpacity
              onPress={() => toggleGetMoreModal()}
              className={`flex-row items-center gap-1.5 rounded-lg px-3 py-1.5 ${
                jCoins && jCoins.raw < 100
                  ? "bg-warning-400/10 border border-warning-400/30"
                  : "bg-gray-800"
              }`}
            >
              <MaterialCommunityIcons name="cash" size={16} color="#fbbf24" />
              <Text
                className={`text-sm font-semibold ${
                  jCoins && jCoins.raw < 0
                    ? "text-danger-400"
                    : jCoins && jCoins.raw < 100
                      ? "text-warning-400"
                      : "text-gray-300"
                }`}
              >
                {jCoins?.value ?? "0"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}
