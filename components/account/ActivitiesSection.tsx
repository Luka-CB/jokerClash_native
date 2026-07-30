import { View, Text } from "react-native";
import { useUserActivityStore } from "@/store/userActivityStore";
import { useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";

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

export function ActivitiesSection() {
  const { activities, status, fetchUserActivities } = useUserActivityStore();
  const { t } = useLanguage();

  useEffect(() => {
    fetchUserActivities();
  }, [fetchUserActivities]);

  return (
    <View className="bg-gray-900 rounded-2xl border border-gray-800 p-6 gap-4">
      <Text className="text-white text-xl font-bold">
        {t("accountScreen", "activities.title")}
      </Text>
      {status === "loading" ? (
        <Text className="text-gray-400">
          {t("accountScreen", "activities.loading")}
        </Text>
      ) : status === "failed" ? (
        <Text className="text-red-400">
          {t("accountScreen", "activities.error")}
        </Text>
      ) : activities.length === 0 ? (
        <Text className="text-gray-400">
          {t("accountScreen", "activities.empty")}
        </Text>
      ) : (
        <View className="gap-2">
          {activities.map((activity) => (
            <View
              key={activity._id}
              className="bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3"
            >
              <Text className="text-white text-sm">{activity.activity}</Text>
              <Text className="text-gray-500 text-xs mt-1">
                {timeAgo(activity.timestamp, t)}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
