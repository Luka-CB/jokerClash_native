import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  Alert,
} from "react-native";
import { useState, useEffect } from "react";
import { useDeleteUserStore } from "@/store/deleteUserStore";
import { router } from "expo-router";
import { useLanguage } from "@/context/LanguageContext";

const deletionReasons = [
  {
    labelKey: "deleteModal.reasons.privacy",
    value: "I have privacy concerns",
    reasonNumber: 1,
  },
  {
    labelKey: "deleteModal.reasons.emails",
    value: "I receive too many emails",
    reasonNumber: 2,
  },
  {
    labelKey: "deleteModal.reasons.newAccount",
    value: "I want to create a new account",
    reasonNumber: 3,
  },
  {
    labelKey: "deleteModal.reasons.notUseful",
    value: "I no longer find the service useful",
    reasonNumber: 4,
  },
  {
    labelKey: "deleteModal.reasons.bugs",
    value: "Platform has too many bugs",
    reasonNumber: 5,
  },
  {
    labelKey: "deleteModal.reasons.time",
    value: "I waste too much time on the platform",
    reasonNumber: 6,
  },
];

export function DeleteModal() {
  const { isDelModalOpen, toggleDelModal, deleteAccount, status, error } =
    useDeleteUserStore();
  const { t } = useLanguage();
  const [selectedReason, setSelectedReason] = useState<{
    value: string;
    reasonNumber: number;
  } | null>(null);
  const [additionalFeedback, setAdditionalFeedback] = useState("");

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    if (status === "failed" && error) {
      Alert.alert(t("accountScreen", "profile.errorTitle"), error);
    }

    if (status === "success") {
      Alert.alert(
        t("accountScreen", "deleteModal.successTitle"),
        t("accountScreen", "deleteModal.successMessage"),
      );
      timeout = setTimeout(() => {
        router.replace("/auth");
      }, 2000);
    }

    return () => clearTimeout(timeout);
  }, [status, error]);

  const handleDelete = () => {
    if (!selectedReason) {
      Alert.alert(
        t("accountScreen", "profile.errorTitle"),
        t("accountScreen", "deleteModal.selectReason"),
      );
      return;
    }

    deleteAccount(
      {
        value: selectedReason.value,
        reasonNumber: selectedReason.reasonNumber,
      },
      additionalFeedback,
    );
  };

  const handleCancelDelete = () => {
    setSelectedReason(null);
    setAdditionalFeedback("");
    toggleDelModal();
  };

  return (
    <Modal
      visible={isDelModalOpen}
      animationType="fade"
      transparent
      onRequestClose={handleCancelDelete}
    >
      <View className="flex-1 bg-black/70 items-center justify-center p-6">
        <View className="bg-gray-900 rounded-2xl border border-gray-800 w-full max-w-2xl max-h-[90%]">
          <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>
            {/* Header */}
            <View className="flex-row items-center justify-between">
              <Text className="text-white text-2xl font-bold">
                {t("accountScreen", "deleteModal.title")}
              </Text>
              <TouchableOpacity
                onPress={handleCancelDelete}
                activeOpacity={0.7}
                className="w-8 h-8 items-center justify-center"
              >
                <Text className="text-gray-400 text-2xl">✕</Text>
              </TouchableOpacity>
            </View>

            <Text className="text-gray-400">
              {t("accountScreen", "deleteModal.description")}
            </Text>

            <View className="h-px bg-gray-800" />

            {/* Reasons */}
            <Text className="text-white text-lg font-semibold">
              {t("accountScreen", "deleteModal.reasonTitle")}
            </Text>
            <View className="gap-2">
              {deletionReasons.map((reason) => (
                <TouchableOpacity
                  key={reason.reasonNumber}
                  onPress={() => setSelectedReason(reason)}
                  activeOpacity={0.7}
                  className={`flex-row items-center gap-3 p-3 rounded-lg border ${
                    selectedReason?.reasonNumber === reason.reasonNumber
                      ? "bg-red-900/20 border-red-500"
                      : "bg-gray-800 border-gray-700"
                  }`}
                >
                  <View
                    className={`w-5 h-5 rounded-full border-2 items-center justify-center ${
                      selectedReason?.reasonNumber === reason.reasonNumber
                        ? "border-red-500"
                        : "border-gray-600"
                    }`}
                  >
                    {selectedReason?.reasonNumber === reason.reasonNumber && (
                      <View className="w-3 h-3 rounded-full bg-red-500" />
                    )}
                  </View>
                  <Text
                    className={
                      selectedReason?.reasonNumber === reason.reasonNumber
                        ? "text-red-400 flex-1"
                        : "text-gray-300 flex-1"
                    }
                  >
                    {t("accountScreen", reason.labelKey)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Additional Feedback */}
            <View className="gap-2">
              <Text className="text-gray-300 font-medium">
                {t("accountScreen", "deleteModal.feedbackLabel")}
              </Text>
              <TextInput
                value={additionalFeedback}
                onChangeText={setAdditionalFeedback}
                placeholder={t(
                  "accountScreen",
                  "deleteModal.feedbackPlaceholder",
                )}
                placeholderTextColor="#6b7280"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white min-h-24"
              />
            </View>

            <View className="h-px bg-gray-800" />

            {/* Actions */}
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={handleCancelDelete}
                disabled={status === "loading"}
                activeOpacity={0.7}
                className="flex-1 py-3 rounded-lg bg-gray-800 border border-gray-700"
              >
                <Text className="text-center font-semibold text-gray-400">
                  {t("accountScreen", "deleteModal.cancel")}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleDelete}
                disabled={!selectedReason || status === "loading"}
                activeOpacity={0.7}
                className={`flex-1 py-3 rounded-lg ${
                  !selectedReason || status === "loading"
                    ? "bg-gray-700"
                    : "bg-red-600"
                }`}
              >
                <Text
                  className={`text-center font-semibold ${
                    !selectedReason || status === "loading"
                      ? "text-gray-500"
                      : "text-white"
                  }`}
                >
                  {status === "loading"
                    ? t("accountScreen", "deleteModal.deleting")
                    : t("accountScreen", "deleteModal.delete")}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
