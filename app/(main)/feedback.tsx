import { useState } from "react";
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import axiosInstance from "@/utils/axios";
import { useLanguage } from "@/context/LanguageContext";

const CATEGORIES = ["bugReport", "suggestion", "complaint", "other"];

export default function FeedbackScreen() {
  const { t } = useLanguage();
  const [category, setCategory] = useState("suggestion");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSubmit = async () => {
    if (!message.trim()) return;
    setLoading(true);
    setStatus("idle");
    try {
      await axiosInstance.post("/api/feedback", {
        category,
        message: message.trim(),
      });
      setStatus("success");
      setMessage("");
    } catch {
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-gray-950"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      <View className="max-w-lg">
        <Text className="text-white text-2xl font-bold mb-1">
          {t("feedbackScreen", "title")}
        </Text>
        <Text className="text-gray-500 text-sm mb-6">
          {t("feedbackScreen", "description")}
        </Text>

        {/* Category */}
        <Text className="text-gray-400 text-xs font-semibold uppercase tracking-widest mb-2">
          {t("feedbackScreen", "categoryLabel")}
        </Text>
        <View className="flex-row flex-wrap gap-2 mb-5">
          {CATEGORIES.map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => setCategory(c)}
              className={`px-4 py-2 rounded-full border ${
                category === c
                  ? "bg-primary-500/10 border-primary-500/40"
                  : "border-gray-700 bg-gray-900"
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  category === c ? "text-primary-400" : "text-gray-400"
                }`}
              >
                {t("feedbackScreen", `categories.${c}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Message */}
        <Text className="text-gray-400 text-xs font-semibold uppercase tracking-widest mb-2">
          {t("feedbackScreen", "messageLabel")}
        </Text>
        <TextInput
          value={message}
          onChangeText={setMessage}
          multiline
          numberOfLines={6}
          placeholder={t("feedbackScreen", "placeholder")}
          placeholderTextColor="#4b5563"
          style={{
            backgroundColor: "#111827",
            borderColor: "#1f2937",
            borderWidth: 1,
            borderRadius: 12,
            padding: 14,
            color: "#f9fafb",
            fontSize: 14,
            minHeight: 120,
            textAlignVertical: "top",
          }}
          className="mb-5"
        />

        {/* Status */}
        {status === "success" && (
          <View className="bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-3 mb-4">
            <Text className="text-green-400 text-sm font-medium">
              {t("feedbackScreen", "success")}
            </Text>
          </View>
        )}
        {status === "error" && (
          <View className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 mb-4">
            <Text className="text-red-400 text-sm font-medium">
              {t("feedbackScreen", "error")}
            </Text>
          </View>
        )}

        {/* Submit */}
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={loading || !message.trim()}
          className={`rounded-xl py-3 items-center ${
            loading || !message.trim() ? "bg-gray-800" : "bg-primary-500"
          }`}
        >
          {loading ? (
            <ActivityIndicator color="#374151" size="small" />
          ) : (
            <Text
              className={`font-bold text-sm ${
                !message.trim() ? "text-gray-600" : "text-gray-950"
              }`}
            >
              {t("feedbackScreen", "submit")}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
