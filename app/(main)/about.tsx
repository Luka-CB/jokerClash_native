import { ScrollView, View, Text } from "react-native";
import { useLanguage } from "@/context/LanguageContext";

const FEATURES = [
  "features.realtime",
  "features.classic",
  "features.scoreboards",
  "features.responsive",
  "features.ui",
];

const VALUES = [{ key: "fairPlay" }, { key: "smooth" }, { key: "community" }];

export default function AboutScreen() {
  const { t } = useLanguage();

  return (
    <ScrollView
      className="flex-1 bg-gray-950"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
    >
      <View className="max-w-2xl gap-4">
        <View className="bg-primary-500/10 border border-primary-500/20 rounded-2xl p-5">
          <View className="bg-primary-500/20 self-start rounded-full px-3 py-1 mb-3">
            <Text className="text-primary-400 text-xs font-semibold">
              {t("aboutScreen", "badge")}
            </Text>
          </View>
          <Text className="text-white text-lg font-bold leading-6 mb-2">
            {t("aboutScreen", "heroTitle")}
          </Text>
          <Text className="text-gray-400 text-sm leading-5">
            {t("aboutScreen", "heroBody")}
          </Text>
        </View>

        <View className="bg-gray-900 rounded-2xl border border-gray-800 p-5">
          <Text className="text-primary-400 font-bold text-sm mb-2">
            {t("aboutScreen", "whoWeAreTitle")}
          </Text>
          <Text className="text-gray-300 text-sm leading-6">
            {t("aboutScreen", "whoWeAreBody")}
          </Text>
        </View>

        <View className="bg-gray-900 rounded-2xl border border-gray-800 p-5">
          <Text className="text-primary-400 font-bold text-sm mb-3">
            {t("aboutScreen", "featuresTitle")}
          </Text>
          {FEATURES.map((f) => (
            <View key={f} className="flex-row gap-2 mb-2">
              <Text className="text-primary-500">✓</Text>
              <Text className="text-gray-300 text-sm flex-1 leading-5">
                {t("aboutScreen", f)}
              </Text>
            </View>
          ))}
        </View>

        <View className="bg-gray-900 rounded-2xl border border-gray-800 p-5">
          <Text className="text-primary-400 font-bold text-sm mb-3">
            {t("aboutScreen", "valuesTitle")}
          </Text>
          {VALUES.map((v) => (
            <View key={v.key} className="mb-4">
              <Text className="text-white font-semibold text-sm mb-1">
                {t("aboutScreen", `values.${v.key}`)}
              </Text>
              <Text className="text-gray-400 text-sm leading-5">
                {t("aboutScreen", `values.${v.key}Text`)}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
