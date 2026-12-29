import { useRef, useState } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useLanguage } from "@/context/LanguageContext";
import { useCommunityStore } from "@/store/communityStore";

import {
  CommunityPreferences,
  DEFAULT_COMMUNITY_PREFERENCES,
  subscribeCommunity,
  getCommunityErrorCode,
} from "@/utils/communityApi";

interface Props {
  initialEmail?: string;
  onClose: () => void;
}

interface CheckboxProps {
  checked: boolean;
  label: string;
  disabled?: boolean;
  onChange: () => void;
}

function Checkbox({ checked, label, disabled, onChange }: CheckboxProps) {
  return (
    <Pressable
      onPress={onChange}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      className="flex-row items-start gap-3 py-2"
    >
      <Ionicons
        name={checked ? "checkbox" : "square-outline"}
        size={24}
        color={checked ? "#86cbaa" : "#9ca3af"}
      />

      <Text className="flex-1 text-gray-300 text-sm leading-5">{label}</Text>
    </Pressable>
  );
}

const preferenceKeys = [
  "playerAvailability",
  "communityEvents",
  "platformUpdates",
] as const;

const errorKeys: Record<string, string> = {
  COMMUNITY_INVALID_EMAIL: "invalidEmail",
  COMMUNITY_CONSENT_REQUIRED: "consentRequired",
  COMMUNITY_INVALID_PREFERENCES: "invalidPreferences",
  COMMUNITY_RATE_LIMITED: "rateLimited",
  COMMUNITY_TEMPORARILY_UNAVAILABLE: "unavailable",
};

export default function SubscriptionForm({
  initialEmail = "",
  onClose,
}: Props) {
  const { t, locale } = useLanguage();

  const markRequested = useCommunityStore((s) => s.markRequested);

  const [email, setEmail] = useState(initialEmail);

  const [preferences, setPreferences] = useState<CommunityPreferences>({
    ...DEFAULT_COMMUNITY_PREFERENCES,
  });

  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const submitting = useRef(false);

  const hasPreferences = Object.values(preferences).some(Boolean);

  const normalizedEmail = email.trim().toLowerCase();

  const validEmail =
    normalizedEmail.length <= 254 &&
    /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(normalizedEmail);

  const disabled = loading || !validEmail || !consent || !hasPreferences;

  function togglePreference(key: keyof CommunityPreferences) {
    setPreferences((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));

    setError("");
  }

  async function handleSubmit() {
    if (disabled || submitting.current) return;

    submitting.current = true;
    setLoading(true);
    setError("");

    try {
      const response = await subscribeCommunity({
        email: normalizedEmail,
        locale,
        consent,
        preferences,
      });

      if (!response.success) {
        setError(response.code);
        return;
      }

      markRequested();
      setSubmitted(true);
    } catch (err) {
      setError(getCommunityErrorCode(err));
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <View className="items-center gap-4 py-5">
        <Ionicons name="checkmark-circle-outline" size={64} color="#86cbaa" />

        <Text className="text-white font-bold text-xl text-center">
          {t("community", "successTitle")}
        </Text>

        <Text className="text-gray-400 text-center leading-6">
          {t("community", "successDescription")}
        </Text>

        <Pressable
          onPress={onClose}
          className="bg-primary-500 rounded-xl py-3 px-8"
        >
          <Text className="text-gray-950 font-bold">
            {t("community", "done")}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="gap-4">
      <Text className="text-gray-400 leading-5">
        {t("community", "formDescription")}
      </Text>

      <View className="gap-2">
        <Text className="text-gray-300 font-medium">
          {t("community", "email")}
        </Text>

        <TextInput
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            setError("");
          }}
          editable={!loading}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          maxLength={254}
          placeholder="you@example.com"
          placeholderTextColor="#6b7280"
          accessibilityLabel={t("community", "email")}
          className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white"
        />
      </View>

      <View>
        <Text className="text-gray-300 font-medium mb-2">
          {t("community", "preferencesTitle")}
        </Text>

        {preferenceKeys.map((key) => (
          <Checkbox
            key={key}
            checked={preferences[key]}
            disabled={loading}
            label={t("community", key)}
            onChange={() => togglePreference(key)}
          />
        ))}
      </View>

      <View className="border-t border-gray-700 pt-2">
        <Checkbox
          checked={consent}
          disabled={loading}
          label={t("community", "consent")}
          onChange={() => {
            setConsent((previous) => !previous);
            setError("");
          }}
        />
      </View>

      {!!error && (
        <View
          accessibilityLiveRegion="polite"
          className="bg-red-950/50 border border-red-800 rounded-lg p-3"
        >
          <Text className="text-red-300 text-sm">
            {t("community", errorKeys[error] || "unavailable")}
          </Text>
        </View>
      )}

      <Pressable
        onPress={handleSubmit}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled, busy: loading }}
        className="bg-primary-500 rounded-xl py-4 items-center justify-center"
        style={{ opacity: disabled ? 0.4 : 1 }}
      >
        {loading ? (
          <ActivityIndicator color="#050914" />
        ) : (
          <Text className="text-gray-950 font-bold">
            {t("community", "notify")}
          </Text>
        )}
      </Pressable>

      <Text className="text-gray-500 text-xs text-center">
        {t("community", "unsubscribeHint")}
      </Text>
    </View>
  );
}
