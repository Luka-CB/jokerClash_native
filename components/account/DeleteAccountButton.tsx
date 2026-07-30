import { View, Text, TouchableOpacity } from "react-native";
import { useDeleteUserStore } from "@/store/deleteUserStore";
import { useLanguage } from "@/context/LanguageContext";

export function DeleteAccountButton() {
  const { toggleDelModal } = useDeleteUserStore();
  const { t } = useLanguage();

  return (
    <View className="bg-gray-900 rounded-2xl border border-gray-800 p-6 gap-3">
      <Text className="text-white text-xl font-bold">
        {t("accountScreen", "deleteAccount.title")}
      </Text>
      <Text className="text-gray-400">
        {t("accountScreen", "deleteAccount.description")}
      </Text>
      <TouchableOpacity
        onPress={toggleDelModal}
        activeOpacity={0.7}
        className="bg-red-900/30 border border-red-800 rounded-lg py-3 mt-2"
      >
        <Text className="text-red-400 font-semibold text-center">
          {t("accountScreen", "deleteAccount.button")}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
