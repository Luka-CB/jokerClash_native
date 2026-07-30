import { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Pressable,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { Image } from "expo-image";
import { usePathname, router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuthStore } from "@/store/authStore";
import { useLanguage } from "@/context/LanguageContext";

const defaultAvatar = require("../../assets/images/default-avatar.jpeg");

interface NavItem {
  label:
    | "lobby"
    | "account"
    | "rules"
    | "feedback"
    | "terms"
    | "about"
    | "privacy";
  path: string;
  icon: string;
}

// expo-router strips the (group) prefix from pathnames
const MAIN_NAV: NavItem[] = [
  { label: "lobby", path: "/", icon: "cards-playing-outline" },
  { label: "account", path: "/account", icon: "account-circle-outline" },
  { label: "rules", path: "/rules", icon: "book-open-outline" },
  { label: "feedback", path: "/feedback", icon: "message-text-outline" },
];

const GUEST_NAV: NavItem[] = [
  { label: "lobby", path: "/", icon: "cards-playing-outline" },
  { label: "rules", path: "/rules", icon: "book-open-outline" },
];

const MORE_NAV: NavItem[] = [
  { label: "terms", path: "/terms", icon: "file-document-outline" },
  { label: "about", path: "/about", icon: "information-outline" },
  { label: "privacy", path: "/privacy", icon: "lock-outline" },
];

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const { t } = useLanguage();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const isPortrait = screenHeight > screenWidth;
  const [showMore, setShowMore] = useState(false);
  const moreButtonRef = useRef<View>(null);
  const [dropPos, setDropPos] = useState({ x: 0, y: 0, h: 0 });

  const avatarUri = user?.avatar
    ? user.avatar.includes("default-avatar.jpeg")
      ? null
      : user.avatar.startsWith("http")
        ? user.avatar
        : `${API_URL}${user.avatar}`
    : null;

  const handleLogout = async () => {
    await logout();
    router.replace("/auth" as any);
  };

  const isActive = (path: string) => pathname === path;

  if (isPortrait) {
    return (
      <View className="h-16 bg-gray-900 border-t border-gray-800">
        <View className="flex-1 flex-row items-center justify-around px-2">
          {(user?.isGuest ? GUEST_NAV : MAIN_NAV).map((item) => (
            <TouchableOpacity
              key={item.path}
              onPress={() => router.push(item.path as any)}
              className="h-14 w-14 items-center justify-center"
              accessibilityRole="button"
              accessibilityLabel={t("navigation", item.label)}
            >
              <MaterialCommunityIcons
                name={item.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                size={24}
                color={isActive(item.path) ? "#98fbcb" : "#9ca3af"}
              />
              {isActive(item.path) && (
                <View className="absolute bottom-1 h-1 w-5 rounded-full bg-primary-400" />
              )}
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            onPress={() => setShowMore(true)}
            className="h-14 w-14 items-center justify-center"
            accessibilityRole="button"
            accessibilityLabel={t("navigation", "more")}
          >
            <MaterialCommunityIcons name="menu" size={25} color="#9ca3af" />
          </TouchableOpacity>
        </View>
        <Modal
          visible={showMore}
          transparent
          animationType="fade"
          onRequestClose={() => setShowMore(false)}
        >
          <Pressable
            className="flex-1 items-center justify-end bg-black/60"
            onPress={() => setShowMore(false)}
          >
            <View className="mb-20 w-64 rounded-xl border border-gray-700 bg-gray-900 p-2">
              {MORE_NAV.map((item) => (
                <TouchableOpacity
                  key={item.path}
                  onPress={() => {
                    setShowMore(false);
                    router.push(item.path as any);
                  }}
                  className="flex-row items-center gap-3 rounded-lg px-3 py-3"
                >
                  <MaterialCommunityIcons
                    name={
                      item.icon as keyof typeof MaterialCommunityIcons.glyphMap
                    }
                    size={20}
                    color={isActive(item.path) ? "#98fbcb" : "#d1d5db"}
                  />
                  <Text className="text-sm text-gray-300">
                    {t("navigation", item.label)}
                  </Text>
                </TouchableOpacity>
              ))}
              {user?.isGuest && (
                <TouchableOpacity
                  onPress={() => {
                    setShowMore(false);
                    router.replace("/auth" as any);
                  }}
                  className="flex-row items-center gap-3 rounded-lg border-t border-gray-800 px-3 py-3"
                >
                  <MaterialCommunityIcons
                    name="login"
                    size={20}
                    color="#98fbcb"
                  />
                  <Text className="text-sm text-primary-400">
                    {t("navigation", "signIn")}
                  </Text>
                </TouchableOpacity>
              )}
              {user && !user.isGuest && (
                <TouchableOpacity
                  onPress={handleLogout}
                  className="flex-row items-center gap-3 rounded-lg border-t border-gray-800 px-3 py-3"
                >
                  <MaterialCommunityIcons
                    name="logout"
                    size={20}
                    color="#9ca3af"
                  />
                  <Text className="text-sm text-gray-400">
                    {t("navigation", "signOut")}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </Pressable>
        </Modal>
      </View>
    );
  }

  const renderNavItem = (item: NavItem) => (
    <TouchableOpacity
      key={item.path}
      onPress={() => router.push(item.path as any)}
      className={`flex-row items-center gap-3 px-3 py-2.5 rounded-xl ${
        isActive(item.path)
          ? "bg-primary-500/10 border border-primary-500/30"
          : "border border-transparent"
      }`}
    >
      <MaterialCommunityIcons
        name={item.icon as keyof typeof MaterialCommunityIcons.glyphMap}
        size={18}
        color={isActive(item.path) ? "#98fbcb" : "#9ca3af"}
      />
      <Text
        className={`text-sm font-medium ${isActive(item.path) ? "text-primary-400" : "text-gray-400"}`}
      >
        {t("navigation", item.label)}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View className="bg-gray-900 border-r border-gray-800">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "space-between" }}
        showsVerticalScrollIndicator={false}
        style={{ width: 140 }}
      >
        <View className="flex-col">
          {/* Profile section */}
          <View className="items-center px-2 py-3 border-b border-gray-800 gap-2">
            <Image
              source={avatarUri ? { uri: avatarUri } : defaultAvatar}
              style={{ width: 44, height: 44, borderRadius: 22 }}
              contentFit="cover"
            />
            <View className="items-center gap-0.5">
              <Text
                className="text-white font-semibold text-xs text-center"
                numberOfLines={1}
              >
                {user ? (user.originalUsername ?? user.username) : null}
              </Text>
              {user?.isGuest && (
                <View className="bg-gray-700 rounded-full px-2 py-0.5">
                  <Text className="text-gray-400 text-[10px]">
                    {t("navigation", "guest")}
                  </Text>
                </View>
              )}
            </View>
            {!user && (
              <TouchableOpacity
                onPress={() => router.replace("/auth" as any)}
                className="bg-primary-500 rounded-lg px-3 py-1.5 mt-0.5"
              >
                <Text className="text-gray-950 font-bold text-xs">
                  {t("navigation", "signIn")}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Nav items */}
          <View className="py-2 gap-0.5 px-1">
            {(user?.isGuest ? GUEST_NAV : MAIN_NAV).map(renderNavItem)}

            {/* Guest — Sign In prompt in nav */}
            {user?.isGuest && (
              <TouchableOpacity
                onPress={() => router.replace("/auth" as any)}
                className="flex-row items-center gap-3 px-3 py-2 rounded-xl border border-transparent mt-0.5"
              >
                <MaterialCommunityIcons
                  name="login"
                  size={18}
                  color="#98fbcb"
                />
                <Text className="text-sm font-medium text-primary-400">
                  {t("navigation", "signIn")}
                </Text>
              </TouchableOpacity>
            )}

            {/* ··· More dropdown */}
            <View ref={moreButtonRef}>
              <TouchableOpacity
                onPress={() => {
                  moreButtonRef.current?.measureInWindow((x, y, _w, h) => {
                    setDropPos({ x, y, h });
                    setShowMore((v) => !v);
                  });
                }}
                className={`flex-row items-center gap-3 px-3 py-2 rounded-xl mt-0.5 ${
                  showMore
                    ? "bg-gray-800 border border-gray-700"
                    : "border border-transparent"
                }`}
              >
                <Text className="text-base text-gray-500">···</Text>
                <Text className="text-sm font-medium text-gray-500">
                  {t("navigation", "more")}
                </Text>
                <Text className="text-xs text-gray-600 ml-auto">
                  {showMore ? "▲" : "▼"}
                </Text>
              </TouchableOpacity>
            </View>

            <Modal
              visible={showMore}
              transparent
              animationType="none"
              onRequestClose={() => setShowMore(false)}
            >
              <Pressable style={{ flex: 1 }} onPress={() => setShowMore(false)}>
                <View
                  style={{
                    position: "absolute",
                    left: dropPos.x,
                    bottom: screenHeight - dropPos.y + 4,
                    width: 160,
                    backgroundColor: "#111827",
                    borderWidth: 1,
                    borderColor: "#374151",
                    borderRadius: 10,
                    paddingVertical: 4,
                    shadowColor: "#000",
                    shadowOpacity: 0.5,
                    shadowRadius: 8,
                    shadowOffset: { width: 0, height: 4 },
                    elevation: 12,
                  }}
                >
                  {MORE_NAV.map((item) => (
                    <TouchableOpacity
                      key={item.path}
                      onPress={() => {
                        setShowMore(false);
                        router.push(item.path as any);
                      }}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 10,
                        paddingHorizontal: 14,
                        paddingVertical: 11,
                        backgroundColor: isActive(item.path)
                          ? "rgba(152,251,203,0.1)"
                          : "transparent",
                      }}
                    >
                      <MaterialCommunityIcons
                        name={
                          item.icon as keyof typeof MaterialCommunityIcons.glyphMap
                        }
                        size={16}
                        color={isActive(item.path) ? "#98fbcb" : "#d1d5db"}
                      />
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: "500",
                          color: isActive(item.path) ? "#98fbcb" : "#d1d5db",
                        }}
                      >
                        {t("navigation", item.label)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </Pressable>
            </Modal>
          </View>
        </View>

        {/* Bottom section: Sign out */}
        <View className="pt-2">
          {user && !user.isGuest && (
            <View className="px-3 pb-2">
              <TouchableOpacity
                onPress={handleLogout}
                className="flex-row items-center gap-3 px-3 py-2 rounded-xl border border-transparent"
              >
                <MaterialCommunityIcons
                  name="logout"
                  size={18}
                  color="#9ca3af"
                />
                <Text className="text-sm font-medium text-gray-500">
                  {t("navigation", "signOut")}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
