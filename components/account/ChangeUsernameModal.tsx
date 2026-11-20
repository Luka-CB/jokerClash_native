import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import { useState, useEffect } from "react";
import { useChangeUsernameStore } from "@/store/changeUsernameStore";
import { useLanguage } from "@/context/LanguageContext";

export function ChangeUsernameModal() {
  const { t } = useLanguage();
  const [username, setUsername] = useState("");

  const {
    isChangeUsernameOpen,
    toggleChangeUsername,
    status,
    error,
    changeUsername,
    resetChangeUsernameState,
  } = useChangeUsernameStore();

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    if (status === "success") {
      Alert.alert(
        t("accountScreen", "changeUsernameModal.successTitle"),
        t("accountScreen", "changeUsernameModal.successMessage"),
      );
      timeout = setTimeout(() => {
        toggleChangeUsername(false);
        resetChangeUsernameState();
        setUsername("");
      }, 2000);
    }
    return () => {
      clearTimeout(timeout);
    };
  }, [status, toggleChangeUsername, resetChangeUsernameState]);

  const handleConfirm = () => {
    if (username.trim() === "") return;
    changeUsername(username);
  };

  const handleClose = () => {
    toggleChangeUsername(false);
    setUsername("");
  };

  return (
    <Modal
      visible={isChangeUsernameOpen}
      animationType="fade"
      transparent
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-black/70 items-center justify-center p-6">
        <View className="bg-gray-900 rounded-2xl border border-gray-800 w-full max-w-md p-6 gap-4">
          {/* Header */}
          <View className="flex-row items-center justify-between">
            <Text className="text-white text-2xl font-bold">
              {t("accountScreen", "changeUsernameModal.title")}
            </Text>
            <TouchableOpacity
              onPress={handleClose}
              activeOpacity={0.7}
              className="w-8 h-8 items-center justify-center"
            >
              <Text className="text-gray-400 text-2xl">✕</Text>
            </TouchableOpacity>
          </View>

          <Text className="text-gray-400">
            {t("accountScreen", "changeUsernameModal.description")}
          </Text>

          {/* Input */}
          <TextInput
            value={username}
            onChangeText={setUsername}
            placeholder={t("accountScreen", "changeUsernameModal.placeholder")}
            placeholderTextColor="#6b7280"
            autoCapitalize="none"
            className={`bg-gray-800 border ${
              error && status === "failed"
                ? "border-red-500"
                : "border-gray-700"
            } rounded-lg px-4 py-3 text-white`}
          />

          {error && status === "failed" && (
            <Text className="text-red-400 text-sm">{error}</Text>
          )}

          {/* Actions */}
          <View className="flex-row gap-3 mt-2">
            <TouchableOpacity
              onPress={handleConfirm}
              disabled={status === "loading" || username.trim() === ""}
              activeOpacity={0.7}
              className={`flex-1 py-3 rounded-lg ${
                status === "loading" || username.trim() === ""
                  ? "bg-gray-700"
                  : "bg-primary-500"
              }`}
            >
              <Text
                className={`text-center font-semibold ${
                  status === "loading" || username.trim() === ""
                    ? "text-gray-500"
                    : "text-gray-950"
                }`}
              >
                {status === "loading"
                  ? t("accountScreen", "changeUsernameModal.saving")
                  : t("accountScreen", "changeUsernameModal.confirm")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleClose}
              disabled={status === "loading"}
              activeOpacity={0.7}
              className="flex-1 py-3 rounded-lg bg-gray-800 border border-gray-700"
            >
              <Text className="text-center font-semibold text-gray-400">
                {t("accountScreen", "changeUsernameModal.cancel")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
