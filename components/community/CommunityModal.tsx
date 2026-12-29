import {
  Modal,
  View,
  Text,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useLanguage } from "@/context/LanguageContext";
import SubscriptionForm from "./SubscriptionForm";

interface Props {
  visible: boolean;
  initialEmail?: string;
  onClose: () => void;
}

export default function CommunityModal({
  visible,
  initialEmail,
  onClose,
}: Props) {
  const { t } = useLanguage();
  const { width, height } = useWindowDimensions();

  const isLandscape = width > height;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      supportedOrientations={["portrait", "landscape-left", "landscape-right"]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 bg-black/70 justify-center items-center"
        style={{ padding: isLandscape ? 12 : 16 }}
      >
        <View
          accessibilityViewIsModal
          className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden"
          style={{
            width: "100%",
            maxWidth: 520,
            maxHeight: height * 0.9,
            flexShrink: 1,
          }}
        >
          <View className="flex-row items-center justify-between border-b border-gray-800 px-5 py-4">
            <View className="flex-row items-center gap-3 flex-1">
              <Ionicons
                name="notifications-outline"
                size={25}
                color="#86cbaa"
              />

              <Text className="text-white text-xl font-bold flex-1">
                {t("community", "modalTitle")}
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={t("community", "close")}
              className="bg-gray-800 rounded-full p-2"
              hitSlop={8}
            >
              <Ionicons name="close" size={22} color="#9ca3af" />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={{ flexShrink: 1 }}
            contentContainerStyle={{ padding: 20 }}
          >
            {visible && (
              <SubscriptionForm initialEmail={initialEmail} onClose={onClose} />
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
