import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { useAuthStore } from "@/store/authStore";
import { useUserAccountStore } from "@/store/userAccountStore";
import { useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { HeaderInfo } from "@/components/account/HeaderInfo";
import { ProfileForm } from "@/components/account/ProfileForm";
import { StatsSection } from "@/components/account/StatsSection";
import { ActivitiesSection } from "@/components/account/ActivitiesSection";
import { DeleteAccountButton } from "@/components/account/DeleteAccountButton";
import { DeleteModal } from "@/components/account/DeleteModal";
import { ChangeUsernameModal } from "@/components/account/ChangeUsernameModal";
import { AvatarGallery } from "@/components/account/AvatarGallery";

export default function AccountScreen() {
  const { user, logout } = useAuthStore();
  const { userAccount, fetchUserAccount, status, error } =
    useUserAccountStore();
  const { t } = useLanguage();

  useEffect(() => {
    fetchUserAccount();
  }, []);

  if (!user) {
    router.replace("/auth");
    return null;
  }

  const handleLogout = async () => {
    await logout();
    router.replace("/auth");
  };

  if (status === "loading") {
    return (
      <View className="flex-1 bg-gray-950 items-center justify-center">
        <ActivityIndicator size="large" color="#98fbcb" />
        <Text className="text-gray-400 mt-3">
          {t("accountScreen", "loading")}
        </Text>
      </View>
    );
  }

  if (status === "error" && error) {
    return (
      <View className="flex-1 bg-gray-950 items-center justify-center p-6">
        <View className="bg-gray-900 rounded-2xl border border-gray-800 p-6 gap-3">
          <Text className="text-white text-xl font-bold">
            {t("accountScreen", "error")}
          </Text>
          <Text className="text-red-400">{error}</Text>
          <TouchableOpacity
            onPress={fetchUserAccount}
            className="bg-primary-500 rounded-lg py-3 mt-2"
          >
            <Text className="text-gray-950 font-semibold text-center">
              {t("accountScreen", "retry")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!userAccount) return null;

  return (
    <ScrollView
      className="flex-1 bg-gray-950"
      contentContainerStyle={{ padding: 24, gap: 24 }}
    >
      {/* Header */}
      <HeaderInfo
        avatar={userAccount.avatar || ""}
        firstName={userAccount.firstName || ""}
        lastName={userAccount.lastName || ""}
        username={userAccount.username || ""}
        originalUsername={userAccount.originalUsername || ""}
        email={userAccount.email || ""}
        isVerified={userAccount.isVerified || false}
        createdAt={userAccount.createdAt || ""}
        provider={userAccount.provider || "local"}
      />

      {/* Profile Form */}
      <ProfileForm
        userAccount={{
          firstName: userAccount.firstName || "",
          lastName: userAccount.lastName || "",
          gender: userAccount.gender || null,
          bio: userAccount.bio || "",
          provider: userAccount.provider || "local",
        }}
      />

      {/* Stats */}
      <StatsSection />

      {/* Activities */}
      <ActivitiesSection />

      {/* Delete Account */}
      {!user.isGuest && <DeleteAccountButton />}

      {/* Sign Out */}
      {!user.isGuest && (
        <TouchableOpacity
          onPress={handleLogout}
          activeOpacity={0.7}
          className="bg-red-900/30 border border-red-800 rounded-xl py-3"
        >
          <Text className="text-red-400 font-semibold text-center">
            {t("accountScreen", "signOut")}
          </Text>
        </TouchableOpacity>
      )}

      {/* Modals */}
      <DeleteModal />
      <ChangeUsernameModal />
      <AvatarGallery />
    </ScrollView>
  );
}
