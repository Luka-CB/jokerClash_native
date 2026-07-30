import { ScrollView, View, Text } from "react-native";
import { useLanguage } from "@/context/LanguageContext";

export default function PrivacyScreen() {
  const { t } = useLanguage();

  const sections = [
    {
      title: t("privacyScreen", "sections.section1.title"),
      intro: t("privacyScreen", "sections.section1.intro"),
      items: [
        {
          strong: t("privacyScreen", "sections.section1.items.0.strong"),
          normal: t("privacyScreen", "sections.section1.items.0.normal"),
        },
        {
          strong: t("privacyScreen", "sections.section1.items.1.strong"),
          normal: t("privacyScreen", "sections.section1.items.1.normal"),
        },
        {
          strong: t("privacyScreen", "sections.section1.items.2.strong"),
          normal: t("privacyScreen", "sections.section1.items.2.normal"),
        },
        {
          strong: t("privacyScreen", "sections.section1.items.3.strong"),
          normal: t("privacyScreen", "sections.section1.items.3.normal"),
        },
      ],
    },
    {
      title: t("privacyScreen", "sections.section2.title"),
      intro: t("privacyScreen", "sections.section2.intro"),
      items: [
        t("privacyScreen", "sections.section2.items.0"),
        t("privacyScreen", "sections.section2.items.1"),
        t("privacyScreen", "sections.section2.items.2"),
        t("privacyScreen", "sections.section2.items.3"),
      ],
    },
    {
      title: t("privacyScreen", "sections.section3.title"),
      items: [
        {
          strong: t("privacyScreen", "sections.section3.items.0.strong"),
          normal: t("privacyScreen", "sections.section3.items.0.normal"),
        },
        {
          strong: t("privacyScreen", "sections.section3.items.1.strong"),
          normal: t("privacyScreen", "sections.section3.items.1.normal"),
        },
        {
          strong: t("privacyScreen", "sections.section3.items.2.strong"),
          normal: t("privacyScreen", "sections.section3.items.2.normal"),
        },
      ],
    },
    {
      title: t("privacyScreen", "sections.section4.title"),
      body: t("privacyScreen", "sections.section4.body"),
    },
    {
      title: t("privacyScreen", "sections.section5.title"),
      items: [
        {
          strong: t("privacyScreen", "sections.section5.items.0.strong"),
          normal: t("privacyScreen", "sections.section5.items.0.normal"),
        },
        {
          strong: t("privacyScreen", "sections.section5.items.1.strong"),
          normal: t("privacyScreen", "sections.section5.items.1.normal"),
        },
        {
          strong: t("privacyScreen", "sections.section5.items.2.strong"),
          normal: t("privacyScreen", "sections.section5.items.2.normal"),
        },
      ],
    },
    {
      title: t("privacyScreen", "sections.section6.title"),
      body: t("privacyScreen", "sections.section6.body"),
    },
    {
      title: t("privacyScreen", "sections.section7.title"),
      body: t("privacyScreen", "sections.section7.body"),
    },
  ];

  return (
    <ScrollView
      className="flex-1 bg-gray-950"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
    >
      <View className="max-w-2xl">
        <Text className="text-white text-2xl font-bold mb-1">
          {t("privacyScreen", "title")}
        </Text>
        <Text className="text-gray-500 text-xs mb-6">
          {t("privacyScreen", "lastUpdatedLabel")}{" "}
          {t("privacyScreen", "lastUpdated")}
        </Text>
        <Text className="text-gray-400 text-sm leading-6 mb-4">
          {t("privacyScreen", "intro")}
        </Text>

        {sections.map((section, index) => (
          <View
            key={section.title || index}
            className="bg-gray-900 rounded-2xl border border-gray-800 p-5 mb-3"
          >
            <Text className="text-primary-400 font-bold text-sm mb-2">
              {section.title}
            </Text>
            {section.intro ? (
              <Text className="text-gray-300 text-sm mb-2">
                {section.intro}
              </Text>
            ) : null}
            {section.body ? (
              <Text className="text-gray-300 text-sm leading-6">
                {section.body}
              </Text>
            ) : null}
            {section.items?.map((item, itemIndex) => {
              if (typeof item === "string") {
                return (
                  <View
                    key={`${section.title}-${itemIndex}`}
                    className="flex-row gap-2 mb-1.5"
                  >
                    <Text className="text-primary-500 text-sm">•</Text>
                    <Text className="text-gray-300 text-sm flex-1 leading-5">
                      {item}
                    </Text>
                  </View>
                );
              }

              return (
                <View
                  key={`${section.title}-${itemIndex}`}
                  className="flex-row gap-2 mb-1.5"
                >
                  <Text className="text-primary-500 text-sm">•</Text>
                  <Text className="text-gray-300 text-sm flex-1 leading-5">
                    <Text className="font-semibold">{item.strong}</Text>{" "}
                    {item.normal}
                  </Text>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
