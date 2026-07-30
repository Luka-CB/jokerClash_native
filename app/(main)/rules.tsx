import { ScrollView, View, Text } from "react-native";
import { useLanguage } from "@/context/LanguageContext";

function SectionTitle({ children }: { children: string }) {
  return (
    <Text className="text-primary-400 font-bold text-base mb-3">
      {children}
    </Text>
  );
}

function SubTitle({ children }: { children: string }) {
  return (
    <Text className="text-gray-200 font-semibold text-sm mb-2 mt-3">
      {children}
    </Text>
  );
}

function RoundsTable({
  rows,
  headers,
}: {
  rows: { round: string; hands: string; cards: string }[];
  headers: { round: string; hands: string; cards: string };
}) {
  return (
    <View className="rounded-xl overflow-hidden border border-gray-700 mb-2">
      <View className="flex-row bg-gray-700">
        {[headers.round, headers.hands, headers.cards].map((h) => (
          <Text
            key={h}
            className="flex-1 text-xs text-gray-300 font-semibold px-3 py-2"
          >
            {h}
          </Text>
        ))}
      </View>
      {rows.map((r, i) => (
        <View
          key={`${r.round}-${i}`}
          className={`flex-row ${i % 2 === 0 ? "bg-gray-800" : "bg-gray-800/60"}`}
        >
          <Text className="flex-1 text-xs text-gray-300 px-3 py-2">
            {r.round}
          </Text>
          <Text className="flex-1 text-xs text-gray-400 px-3 py-2">
            {r.hands}
          </Text>
          <Text className="flex-1 text-xs text-gray-400 px-3 py-2">
            {r.cards}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function RulesScreen() {
  const { t } = useLanguage();

  const classicRounds = [
    {
      round: t("rulesScreen", "classicRounds.0.round"),
      hands: t("rulesScreen", "classicRounds.0.hands"),
      cards: t("rulesScreen", "classicRounds.0.cards"),
    },
    {
      round: t("rulesScreen", "classicRounds.1.round"),
      hands: t("rulesScreen", "classicRounds.1.hands"),
      cards: t("rulesScreen", "classicRounds.1.cards"),
    },
    {
      round: t("rulesScreen", "classicRounds.2.round"),
      hands: t("rulesScreen", "classicRounds.2.hands"),
      cards: t("rulesScreen", "classicRounds.2.cards"),
    },
    {
      round: t("rulesScreen", "classicRounds.3.round"),
      hands: t("rulesScreen", "classicRounds.3.hands"),
      cards: t("rulesScreen", "classicRounds.3.cards"),
    },
  ];

  const ninesRounds = [
    {
      round: t("rulesScreen", "ninesRounds.0.round"),
      hands: t("rulesScreen", "ninesRounds.0.hands"),
      cards: t("rulesScreen", "ninesRounds.0.cards"),
    },
    {
      round: t("rulesScreen", "ninesRounds.1.round"),
      hands: t("rulesScreen", "ninesRounds.1.hands"),
      cards: t("rulesScreen", "ninesRounds.1.cards"),
    },
    {
      round: t("rulesScreen", "ninesRounds.2.round"),
      hands: t("rulesScreen", "ninesRounds.2.hands"),
      cards: t("rulesScreen", "ninesRounds.2.cards"),
    },
    {
      round: t("rulesScreen", "ninesRounds.3.round"),
      hands: t("rulesScreen", "ninesRounds.3.hands"),
      cards: t("rulesScreen", "ninesRounds.3.cards"),
    },
  ];

  const steps = [
    t("rulesScreen", "steps.0"),
    t("rulesScreen", "steps.1"),
    t("rulesScreen", "steps.2"),
    t("rulesScreen", "steps.3"),
    t("rulesScreen", "steps.4"),
    t("rulesScreen", "steps.5"),
  ];

  const jokerRules = [
    t("rulesScreen", "jokerRules.0"),
    t("rulesScreen", "jokerRules.1"),
    t("rulesScreen", "jokerRules.2"),
    t("rulesScreen", "jokerRules.3"),
    t("rulesScreen", "jokerRules.4"),
    t("rulesScreen", "jokerRules.5"),
    t("rulesScreen", "jokerRules.6"),
  ];

  const scoring = [
    {
      title: t("rulesScreen", "scoring.0.title"),
      body: t("rulesScreen", "scoring.0.body"),
      formula: t("rulesScreen", "scoring.0.formula"),
    },
    {
      title: t("rulesScreen", "scoring.1.title"),
      body: t("rulesScreen", "scoring.1.body"),
      formula: t("rulesScreen", "scoring.1.formula"),
    },
    {
      title: t("rulesScreen", "scoring.2.title"),
      body: t("rulesScreen", "scoring.2.body"),
      formula: t("rulesScreen", "scoring.2.formula"),
    },
    {
      title: t("rulesScreen", "scoring.3.title"),
      body: t("rulesScreen", "scoring.3.body"),
      formula: t("rulesScreen", "scoring.3.formula"),
    },
  ];

  const normalItems = [
    t("rulesScreen", "coins.normalItems.0"),
    t("rulesScreen", "coins.normalItems.1"),
    t("rulesScreen", "coins.normalItems.2"),
    t("rulesScreen", "coins.normalItems.3"),
  ];

  const betItems = [
    t("rulesScreen", "coins.betItems.0"),
    t("rulesScreen", "coins.betItems.1"),
    t("rulesScreen", "coins.betItems.2"),
  ];

  return (
    <ScrollView
      className="flex-1 bg-gray-950"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
    >
      <View className="max-w-2xl">
        <Text className="text-white text-2xl font-bold mb-1">
          {t("rulesScreen", "title")}
        </Text>
        <Text className="text-gray-500 text-sm mb-6">
          {t("rulesScreen", "subtitle")}
        </Text>

        <View className="bg-gray-900 rounded-2xl border border-gray-800 p-5 mb-4">
          <SectionTitle>{t("rulesScreen", "section1")}</SectionTitle>
          <SubTitle>{t("rulesScreen", "classic")}</SubTitle>
          <RoundsTable
            rows={classicRounds}
            headers={{
              round: t("rulesScreen", "table.round"),
              hands: t("rulesScreen", "table.hands"),
              cards: t("rulesScreen", "table.cards"),
            }}
          />
          <SubTitle>{t("rulesScreen", "nines")}</SubTitle>
          <RoundsTable
            rows={ninesRounds}
            headers={{
              round: t("rulesScreen", "table.round"),
              hands: t("rulesScreen", "table.hands"),
              cards: t("rulesScreen", "table.cards"),
            }}
          />
        </View>

        <View className="bg-gray-900 rounded-2xl border border-gray-800 p-5 mb-4">
          <SectionTitle>{t("rulesScreen", "section2")}</SectionTitle>
          {steps.map((step, i) => (
            <View key={i} className="flex-row gap-3 mb-2">
              <View className="w-5 h-5 rounded-full bg-primary-500/20 items-center justify-center mt-0.5">
                <Text className="text-primary-400 text-xs font-bold">
                  {i + 1}
                </Text>
              </View>
              <Text className="text-gray-300 text-sm flex-1 leading-5">
                {step}
              </Text>
            </View>
          ))}
        </View>

        <View className="bg-gray-900 rounded-2xl border border-gray-800 p-5 mb-4">
          <SectionTitle>{t("rulesScreen", "section3")}</SectionTitle>
          {jokerRules.map((rule, i) => (
            <View key={i} className="flex-row gap-2 mb-2">
              <Text className="text-primary-500 text-sm">•</Text>
              <Text className="text-gray-300 text-sm flex-1 leading-5">
                {rule}
              </Text>
            </View>
          ))}
        </View>

        <View className="bg-gray-900 rounded-2xl border border-gray-800 p-5 mb-4">
          <SectionTitle>{t("rulesScreen", "section4")}</SectionTitle>
          {scoring.map((c) => (
            <View key={c.title} className="mb-4">
              <Text className="text-gray-200 font-semibold text-sm mb-1">
                {c.title}
              </Text>
              <Text className="text-gray-400 text-sm">{c.body}</Text>
              {c.formula && (
                <View className="bg-gray-800 rounded-lg px-3 py-1.5 mt-1.5 self-start">
                  <Text className="text-primary-200 text-xs font-mono">
                    {c.formula}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>

        <View className="bg-gray-900 rounded-2xl border border-gray-800 p-5">
          <SectionTitle>{t("rulesScreen", "section5")}</SectionTitle>
          <SubTitle>{t("rulesScreen", "coins.normalTitle")}</SubTitle>
          {normalItems.map((r) => (
            <View key={r} className="flex-row gap-2 mb-1">
              <Text className="text-primary-500 text-sm">•</Text>
              <Text className="text-gray-300 text-sm">{r}</Text>
            </View>
          ))}
          <Text className="text-gray-500 text-xs mt-2 mb-4">
            {t("rulesScreen", "coins.normalNote")}
          </Text>
          <SubTitle>{t("rulesScreen", "coins.betTitle")}</SubTitle>
          {betItems.map((r) => (
            <View key={r} className="flex-row gap-2 mb-1">
              <Text className="text-primary-500 text-sm">•</Text>
              <Text className="text-gray-300 text-sm">{r}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
