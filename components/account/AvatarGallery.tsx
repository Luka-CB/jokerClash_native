import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import { useAvatarStore } from "@/store/avatarStore";
import { useUserAccountStore } from "@/store/userAccountStore";
import { useEffect } from "react";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export function AvatarGallery() {
  const {
    avatars,
    status,
    isAvatarGalleryOpen,
    toggleAvatarGallery,
    getAvatars,
    newAvatar,
    setNewAvatar,
  } = useAvatarStore();

  const { updateUserAvatar, updateAvatarStatus, userAccount } =
    useUserAccountStore();

  useEffect(() => {
    if (isAvatarGalleryOpen && avatars.length === 0) {
      getAvatars();
    }
  }, [isAvatarGalleryOpen, avatars.length, getAvatars]);

  useEffect(() => {
    if (updateAvatarStatus === "success") {
      Alert.alert("Success", "Avatar updated successfully");
      toggleAvatarGallery();
      setNewAvatar("");
    } else if (updateAvatarStatus === "error") {
      Alert.alert("Error", "Failed to update avatar");
    }
  }, [updateAvatarStatus, toggleAvatarGallery, setNewAvatar]);

  const handleSave = () => {
    if (!newAvatar) {
      Alert.alert("Error", "Please select an avatar");
      return;
    }
    updateUserAvatar(newAvatar);
  };

  const handleClose = () => {
    setNewAvatar("");
    toggleAvatarGallery();
  };

  const currentAvatar = userAccount?.avatar || "";

  return (
    <Modal
      visible={isAvatarGalleryOpen}
      animationType="fade"
      transparent
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-black/70 items-center justify-center p-6">
        <View
          className="bg-gray-900 rounded-2xl border border-gray-800 w-full max-w-3xl"
          style={{ height: 600, maxHeight: "80%" }}
        >
          {/* Header */}
          <View className="p-6 pb-4 flex-row items-center justify-between border-b border-gray-800">
            <Text className="text-white text-2xl font-bold">Choose Avatar</Text>
            <TouchableOpacity
              onPress={handleClose}
              activeOpacity={0.7}
              className="w-8 h-8 items-center justify-center"
            >
              <Text className="text-gray-400 text-2xl">✕</Text>
            </TouchableOpacity>
          </View>

          {/* Gallery - Scrollable Area */}
          <View style={{ flex: 1 }}>
            {status === "loading" ? (
              <View className="flex-1 items-center justify-center">
                <ActivityIndicator size="large" color="#98fbcb" />
                <Text className="text-gray-400 mt-3">Loading avatars...</Text>
              </View>
            ) : status === "failed" ? (
              <View className="flex-1 items-center justify-center">
                <Text className="text-red-400">Failed to load avatars</Text>
              </View>
            ) : (
              <ScrollView
                contentContainerStyle={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 12,
                  padding: 24,
                }}
                showsVerticalScrollIndicator={true}
              >
                {avatars.map((avatar) => {
                  const avatarUrl = avatar.url.startsWith("http")
                    ? avatar.url
                    : `${API_URL}${avatar.url}`;
                  const isSelected = newAvatar === avatar.url;
                  const isCurrent = currentAvatar === avatar.url;

                  return (
                    <TouchableOpacity
                      key={avatar._id}
                      onPress={() => setNewAvatar(avatar.url)}
                      activeOpacity={0.7}
                      className={`border-2 rounded-2xl ${
                        isSelected
                          ? "border-primary-500"
                          : isCurrent
                            ? "border-yellow-500"
                            : "border-gray-700"
                      }`}
                    >
                      <Image
                        source={{ uri: avatarUrl }}
                        style={{ width: 80, height: 80, borderRadius: 14 }}
                        contentFit="cover"
                      />
                      {isCurrent && !isSelected && (
                        <View className="absolute top-1 right-1 bg-yellow-500 rounded-full w-5 h-5 items-center justify-center">
                          <Text className="text-xs">✓</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
          </View>

          {/* Actions - Fixed at Bottom */}
          <View className="p-6 pt-4 flex-row gap-3 border-t border-gray-800">
            <TouchableOpacity
              onPress={handleClose}
              disabled={updateAvatarStatus === "loading"}
              activeOpacity={0.7}
              className="flex-1 py-3 rounded-lg bg-gray-800 border border-gray-700"
            >
              <Text className="text-center font-semibold text-gray-400">
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              disabled={!newAvatar || updateAvatarStatus === "loading"}
              activeOpacity={0.7}
              className={`flex-1 py-3 rounded-lg ${
                !newAvatar || updateAvatarStatus === "loading"
                  ? "bg-gray-700"
                  : "bg-primary-500"
              }`}
            >
              <Text
                className={`text-center font-semibold ${
                  !newAvatar || updateAvatarStatus === "loading"
                    ? "text-gray-500"
                    : "text-gray-950"
                }`}
              >
                {updateAvatarStatus === "loading" ? "Saving..." : "Save"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
