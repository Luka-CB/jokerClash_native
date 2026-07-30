import { ScrollView, View, Text } from "react-native";
import { useLanguage } from "@/context/LanguageContext";

export default function TermsScreen() {
  const { t } = useLanguage();

  const sections = [
    {
      n: "1",
      title: t("termsScreen", "sections.section1.title"),
      body: t("termsScreen", "sections.section1.body"),
    },
    {
      n: "2",
      title: t("termsScreen", "sections.section2.title"),
      body: t("termsScreen", "sections.section2.body"),
    },
    {
      n: "3",
      title: t("termsScreen", "sections.section3.title"),
      body: t("termsScreen", "sections.section3.body"),
    },
    {
      n: "4",
      title: t("termsScreen", "sections.section4.title"),
      body: t("termsScreen", "sections.section4.body"),
      bullets: [
        t("termsScreen", "sections.section4.bullets.0"),
        t("termsScreen", "sections.section4.bullets.1"),
        t("termsScreen", "sections.section4.bullets.2"),
        t("termsScreen", "sections.section4.bullets.3"),
      ],
    },
    {
      n: "5",
      title: t("termsScreen", "sections.section5.title"),
      body: t("termsScreen", "sections.section5.body"),
    },
    {
      n: "6",
      title: t("termsScreen", "sections.section6.title"),
      body: t("termsScreen", "sections.section6.body"),
    },
    {
      n: "7",
      title: t("termsScreen", "sections.section7.title"),
      body: t("termsScreen", "sections.section7.body"),
    },
    {
      n: "8",
      title: t("termsScreen", "sections.section8.title"),
      body: t("termsScreen", "sections.section8.body"),
    },
    {
      n: "9",
      title: t("termsScreen", "sections.section9.title"),
      body: t("termsScreen", "sections.section9.body"),
    },
    {
      n: "10",
      title: t("termsScreen", "sections.section10.title"),
      body: t("termsScreen", "sections.section10.body"),
    },
    {
      n: "11",
      title: t("termsScreen", "sections.section11.title"),
      body: t("termsScreen", "sections.section11.body"),
    },
    {
      n: "12",
      title: t("termsScreen", "sections.section12.title"),
      body: t("termsScreen", "sections.section12.body"),
    },
    {
      n: "13",
      title: t("termsScreen", "sections.section13.title"),
      body: t("termsScreen", "sections.section13.body"),
    },
  ];

  return (
    <ScrollView
      className="flex-1 bg-gray-950"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
    >
      <View className="max-w-2xl">
        <Text className="text-white text-2xl font-bold mb-1">
          {t("termsScreen", "title")}
        </Text>
        <View className="flex-row gap-1 mb-6">
          <Text className="text-gray-500 text-xs font-semibold">
            {t("termsScreen", "effectiveDateLabel")}
          </Text>
          <Text className="text-gray-500 text-xs">
            {t("termsScreen", "effectiveDate")}
          </Text>
        </View>

        {sections.map((s) => (
          <View
            key={s.n}
            className="bg-gray-900 rounded-2xl border border-gray-800 p-5 mb-3"
          >
            <Text className="text-primary-400 font-bold text-sm mb-2">
              {s.n}. {s.title}
            </Text>
            {s.body ? (
              <Text className="text-gray-300 text-sm leading-6">{s.body}</Text>
            ) : null}
            {s.bullets?.map((b) => (
              <View key={b} className="flex-row gap-2 mt-2">
                <Text className="text-primary-500 text-sm">•</Text>
                <Text className="text-gray-300 text-sm flex-1 leading-5">
                  {b}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
