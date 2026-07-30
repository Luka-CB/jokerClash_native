import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { useState, useEffect, useMemo } from "react";
import { useUserAccountStore } from "@/store/userAccountStore";
import { useUserActivityStore } from "@/store/userActivityStore";
import { useLanguage } from "@/context/LanguageContext";

interface ProfileFormProps {
  userAccount: {
    firstName: string;
    lastName: string;
    gender?: "male" | "female" | null;
    bio: string;
    provider: "local" | "google";
  };
}

type User = {
  firstName: string;
  lastName: string;
  gender?: "male" | "female" | null;
  password?: string;
  bio?: string;
};

function getInitialForm(ua?: ProfileFormProps["userAccount"]): User {
  return {
    firstName: ua?.firstName ?? "",
    lastName: ua?.lastName ?? "",
    gender: ua?.gender ?? null,
    password: "",
    bio: ua?.bio ?? "",
  };
}

export function ProfileForm({ userAccount }: ProfileFormProps) {
  const initialForm = useMemo(() => getInitialForm(userAccount), [userAccount]);
  const [form, setForm] = useState<User>(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [isPassError, setIsPassError] = useState(false);

  const { updateUserAccount, updateStatus } = useUserAccountStore();
  const { fetchUserActivities } = useUserActivityStore();
  const { t } = useLanguage();

  useEffect(() => {
    setForm(initialForm);
  }, [initialForm]);

  useEffect(() => {
    if (isPassError && form.password && form.password.length >= 6) {
      setIsPassError(false);
    }
  }, [isPassError, form.password]);

  useEffect(() => {
    if (updateStatus === "success") {
      Alert.alert(
        t("accountScreen", "profile.successTitle"),
        t("accountScreen", "profile.successMessage"),
      );
      fetchUserActivities();
    } else if (updateStatus === "error") {
      Alert.alert(
        t("accountScreen", "profile.errorTitle"),
        t("accountScreen", "profile.errorMessage"),
      );
    }
  }, [updateStatus, fetchUserActivities]);

  function handleSave() {
    if (form.password && form.password.length < 6) {
      setIsPassError(true);
      Alert.alert(
        t("accountScreen", "profile.errorTitle"),
        t("accountScreen", "profile.passwordError"),
      );
      return;
    }

    updateUserAccount(form);
  }

  function handleChange(name: keyof User, value: string) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function resetForm() {
    setForm(initialForm);
  }

  const isModified = useMemo(() => {
    return JSON.stringify(form) !== JSON.stringify(initialForm);
  }, [form, initialForm]);

  return (
    <View className="bg-gray-900 rounded-2xl border border-gray-800 p-6 gap-4">
      <Text className="text-white text-xl font-bold">
        {t("accountScreen", "profile.title")}
      </Text>
      <Text className="text-gray-400 text-sm">
        {userAccount?.bio || t("accountScreen", "profile.defaultBio")}
      </Text>

      {/* First Name */}
      <View className="gap-1.5">
        <Text className="text-gray-300 text-sm font-medium">
          {t("accountScreen", "profile.firstName")}
        </Text>
        <TextInput
          value={form.firstName}
          onChangeText={(value) => handleChange("firstName", value)}
          placeholder={t("accountScreen", "profile.firstNamePlaceholder")}
          placeholderTextColor="#6b7280"
          className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white"
        />
      </View>

      {/* Last Name */}
      <View className="gap-1.5">
        <Text className="text-gray-300 text-sm font-medium">
          {t("accountScreen", "profile.lastName")}
        </Text>
        <TextInput
          value={form.lastName}
          onChangeText={(value) => handleChange("lastName", value)}
          placeholder={t("accountScreen", "profile.lastNamePlaceholder")}
          placeholderTextColor="#6b7280"
          className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white"
        />
      </View>

      {/* Gender */}
      <View className="gap-1.5">
        <Text className="text-gray-300 text-sm font-medium">
          {t("accountScreen", "profile.gender")}
        </Text>
        <View className="flex-row gap-3">
          {[
            { label: t("accountScreen", "profile.select"), value: "" },
            { label: t("accountScreen", "profile.male"), value: "male" },
            { label: t("accountScreen", "profile.female"), value: "female" },
          ].map((option) => (
            <TouchableOpacity
              key={option.value}
              onPress={() => handleChange("gender", option.value as any)}
              activeOpacity={0.7}
              className={`flex-1 py-3 rounded-lg border ${
                form.gender === option.value || (!form.gender && !option.value)
                  ? "bg-primary-500/20 border-primary-500"
                  : "bg-gray-800 border-gray-700"
              }`}
            >
              <Text
                className={`text-center font-medium ${
                  form.gender === option.value ||
                  (!form.gender && !option.value)
                    ? "text-primary-400"
                    : "text-gray-400"
                }`}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Password (only for local accounts) */}
      {userAccount?.provider === "local" && (
        <View className="gap-1.5">
          <Text className="text-gray-300 text-sm font-medium">
            {t("accountScreen", "profile.password")}
          </Text>
          <View className="relative">
            <TextInput
              value={form.password}
              onChangeText={(value) => handleChange("password", value)}
              placeholder={t("accountScreen", "profile.passwordPlaceholder")}
              placeholderTextColor="#6b7280"
              secureTextEntry={!showPassword}
              className={`bg-gray-800 border ${
                isPassError ? "border-red-500" : "border-gray-700"
              } rounded-lg px-4 py-3 text-white pr-12`}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              activeOpacity={0.7}
              className="absolute right-4 top-3"
            >
              <Text className="text-gray-400">
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Bio */}
      <View className="gap-1.5">
        <Text className="text-gray-300 text-sm font-medium">
          {t("accountScreen", "profile.bio")}
        </Text>
        <TextInput
          value={form.bio}
          onChangeText={(value) => handleChange("bio", value)}
          placeholder={t("accountScreen", "profile.bioPlaceholder")}
          placeholderTextColor="#6b7280"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white min-h-24"
        />
      </View>

      {/* Provider Display */}
      <View className="gap-1.5">
        <Text className="text-gray-300 text-sm font-medium">
          {t("accountScreen", "profile.accountType")}
        </Text>
        <View className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-3">
          <Text className="text-gray-400">
            {userAccount?.provider === "google"
              ? t("accountScreen", "profile.googleAccount")
              : t("accountScreen", "profile.localAccount")}
          </Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View className="flex-row gap-3 mt-2">
        <TouchableOpacity
          onPress={handleSave}
          disabled={!isModified || updateStatus === "loading"}
          activeOpacity={0.7}
          className={`flex-1 py-3 rounded-lg ${
            !isModified || updateStatus === "loading"
              ? "bg-gray-700"
              : "bg-primary-500"
          }`}
        >
          <Text
            className={`text-center font-semibold ${
              !isModified || updateStatus === "loading"
                ? "text-gray-500"
                : "text-gray-950"
            }`}
          >
            {updateStatus === "loading"
              ? t("accountScreen", "profile.saving")
              : t("accountScreen", "profile.save")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={resetForm}
          disabled={updateStatus === "loading"}
          activeOpacity={0.7}
          className="flex-1 py-3 rounded-lg bg-gray-800 border border-gray-700"
        >
          <Text className="text-center font-semibold text-gray-400">
            {t("accountScreen", "profile.discard")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
