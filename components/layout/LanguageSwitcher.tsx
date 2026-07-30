import { useRef, useState } from "react";
import {
  Modal,
  Pressable,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Locale, useLanguage } from "@/context/LanguageContext";

const OPTIONS: { locale: Locale; short: string; flag: string }[] = [
  { locale: "en", short: "EN", flag: "🇬🇧" },
  { locale: "ka", short: "KA", flag: "🇬🇪" },
  { locale: "ru", short: "RU", flag: "🇷🇺" },
];

export default function LanguageSwitcher() {
  const { locale, setLocale, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ left: 0, top: 0 });
  const pickerRef = useRef<View>(null);
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const current =
    OPTIONS.find((option) => option.locale === locale) ?? OPTIONS[0];

  const openMenu = () => {
    pickerRef.current?.measureInWindow((x, y, width, height) => {
      const menuWidth = 192;
      const menuHeight = 190;
      const horizontalPadding = 8;
      const left = Math.min(
        Math.max(x + width - menuWidth, horizontalPadding),
        Math.max(
          horizontalPadding,
          screenWidth - menuWidth - horizontalPadding,
        ),
      );
      const belowTop = y + height + 8;
      const top =
        belowTop + menuHeight <= screenHeight - horizontalPadding
          ? belowTop
          : Math.max(horizontalPadding, y - menuHeight - 8);

      setMenuPosition({ left, top });
      setOpen(true);
    });
  };

  return (
    <>
      <TouchableOpacity
        ref={pickerRef}
        onPress={openMenu}
        activeOpacity={0.8}
        className="flex-row items-center gap-2 rounded-lg border border-primary-600 bg-gray-800 px-3 py-2"
        accessibilityRole="button"
        accessibilityLabel={t("language", "label")}
      >
        <Text className="text-base">{current.flag}</Text>
        <Text className="text-xs font-bold tracking-widest text-gray-200">
          {current.short}
        </Text>
        <MaterialCommunityIcons name="chevron-down" size={15} color="#9ca3af" />
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          className="flex-1 bg-black/60"
          onPress={() => setOpen(false)}
        >
          <View
            className="w-48 rounded-xl border border-gray-700 bg-gray-900 p-1.5"
            style={{
              position: "absolute",
              left: menuPosition.left,
              top: menuPosition.top,
            }}
            onStartShouldSetResponder={() => true}
          >
            <Text className="px-3 pb-2 pt-2 text-xs font-semibold text-gray-500">
              {t("language", "label")}
            </Text>
            {OPTIONS.map((option) => {
              const active = option.locale === locale;
              return (
                <TouchableOpacity
                  key={option.locale}
                  onPress={() => {
                    setLocale(option.locale);
                    setOpen(false);
                  }}
                  className={`flex-row items-center justify-between rounded-lg px-3 py-2.5 ${
                    active ? "bg-primary-500/15" : ""
                  }`}
                >
                  <View className="flex-row items-center gap-2.5">
                    <Text className="text-base">{option.flag}</Text>
                    <Text
                      className={`text-sm ${
                        active
                          ? "font-semibold text-primary-400"
                          : "text-gray-300"
                      }`}
                    >
                      {t("language", option.locale)}
                    </Text>
                  </View>
                  <Text className="text-[10px] tracking-widest text-gray-500">
                    {option.short}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}
