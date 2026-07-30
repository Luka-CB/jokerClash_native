import { View, Text, ActivityIndicator } from "react-native";
import { useUserStatsStore } from "@/store/userStatsStore";
import { useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";

export function StatsSection() {
  const { stats, status, error, fetchStats } = useUserStatsStore();
  const { t } = useLanguage();

  useEffect(() => {
    if (stats?._id) return;
    fetchStats();
  }, [stats, fetchStats]);

  if (status === "loading") {
    return (
      <View className="bg-gray-900 rounded-2xl border border-gray-800 p-6 items-center justify-center min-h-64">
        <ActivityIndicator size="large" color="#98fbcb" />
        <Text className="text-gray-400 mt-3">
          {t("accountScreen", "stats.loading")}
        </Text>
      </View>
    );
  }

  if (status === "failed") {
    return (
      <View className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
        <Text className="text-red-400">
          {error || t("accountScreen", "stats.error")}
        </Text>
      </View>
    );
  }

  const statCards = [
    {
      label: t("accountScreen", "stats.gamesPlayed"),
      value: stats?.gamesPlayed || 0,
    },
    {
      label: t("accountScreen", "stats.firstPlace"),
      value: stats?.gamesFinished.first || 0,
    },
    {
      label: t("accountScreen", "stats.secondPlace"),
      value: stats?.gamesFinished.second || 0,
    },
    {
      label: t("accountScreen", "stats.thirdPlace"),
      value: stats?.gamesFinished.third || 0,
    },
    {
      label: t("accountScreen", "stats.fourthPlace"),
      value: stats?.gamesFinished.fourth || 0,
    },
    {
      label: t("accountScreen", "stats.gamesLeft"),
      value: stats?.gamesLeft || 0,
    },
    { label: t("accountScreen", "stats.rating"), value: stats?.rating || 0 },
    {
      label: t("accountScreen", "stats.topScore"),
      value: stats?.topScore || 0,
    },
    {
      label: t("accountScreen", "stats.level"),
      value: stats?.level || "novice",
    },
    {
      label: t("accountScreen", "stats.progression"),
      value: stats?.progressionScore || 0,
    },
  ];

  return (
    <View className="bg-gray-900 rounded-2xl border border-gray-800 p-6 gap-4">
      <Text className="text-white text-xl font-bold">
        {t("accountScreen", "stats.title")}
      </Text>
      <View className="flex-row flex-wrap gap-3">
        {statCards.map((stat, idx) => (
          <View
            key={idx}
            className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 gap-1"
            style={{ width: "48%" }}
          >
            <Text className="text-2xl font-bold text-primary-400">
              {stat.value}
            </Text>
            <Text className="text-gray-400 text-xs">{stat.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
