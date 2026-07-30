import {
  View,
  TextInput,
  Modal,
  TouchableOpacity,
  Pressable,
} from "react-native";
import { useEffect, useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import useFilterStore from "@/store/filterStore";
import { useRoomStore } from "@/store/roomStore";
import { getSocket } from "@/utils/socket";
import { useLanguage } from "@/context/LanguageContext";

interface SearchProps {
  compact?: boolean;
  inlineInRow?: boolean;
}

export default function Search({
  compact = false,
  inlineInRow = false,
}: SearchProps) {
  const { searchQuery, setSearchQuery } = useFilterStore();
  const { t } = useLanguage();
  const rooms = useRoomStore((s) => s.rooms);
  const [showSearch, setShowSearch] = useState(false);

  const isSearchDisabled = rooms.length === 0 && searchQuery.trim() === "";

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const q = searchQuery.trim();
    const timeout = setTimeout(() => {
      socket.emit("searchRooms", q);
    }, 500);

    return () => {
      clearTimeout(timeout);
    };
  }, [searchQuery]);

  if (inlineInRow) {
    return (
      <View
        className={`flex-1 flex-row items-center bg-gray-800 rounded-lg px-3 py-1.5 border border-gray-700 ${
          isSearchDisabled ? "opacity-50" : ""
        }`}
      >
        <TextInput
          placeholder={t("rooms", "searchRooms")}
          placeholderTextColor="#9CA3AF"
          value={searchQuery}
          onChangeText={setSearchQuery}
          editable={!isSearchDisabled}
          style={{ color: "#e5e7eb" }}
          className="flex-1 text-xs py-0.5"
        />
        <MaterialCommunityIcons name="magnify" size={18} color="#9ca3af" />
      </View>
    );
  }

  if (compact) {
    return (
      <>
        <TouchableOpacity
          onPress={() => setShowSearch(true)}
          className="h-10 w-10 items-center justify-center rounded-lg bg-gray-800"
          accessibilityRole="button"
          accessibilityLabel={t("rooms", "searchRooms")}
        >
          <MaterialCommunityIcons name="magnify" size={21} color="#d1d5db" />
        </TouchableOpacity>
        <Modal
          visible={showSearch}
          transparent
          animationType="fade"
          onRequestClose={() => setShowSearch(false)}
        >
          <Pressable
            className="flex-1 items-center justify-start bg-black/60 px-5"
            style={{ paddingTop: 72 }}
            onPress={() => setShowSearch(false)}
          >
            <View className="w-full max-w-md flex-row items-center rounded-xl border border-gray-700 bg-gray-900 px-3 py-2">
              <TextInput
                autoFocus
                placeholder={t("rooms", "searchRooms")}
                placeholderTextColor="#9CA3AF"
                value={searchQuery}
                onChangeText={setSearchQuery}
                editable={!isSearchDisabled}
                className="flex-1 text-gray-300 text-sm"
              />
              <TouchableOpacity
                onPress={() => setShowSearch(false)}
                accessibilityRole="button"
                accessibilityLabel="Close search"
              >
                <MaterialCommunityIcons
                  name="close"
                  size={20}
                  color="#9ca3af"
                />
              </TouchableOpacity>
            </View>
          </Pressable>
        </Modal>
      </>
    );
  }

  return (
    <View
      className={`flex-row items-center bg-gray-800 rounded-lg px-3 py-1.5 ${
        isSearchDisabled ? "opacity-50" : ""
      }`}
      style={{ width: 140 }}
    >
      <TextInput
        placeholder={t("rooms", "searchRooms")}
        placeholderTextColor="#9CA3AF"
        value={searchQuery}
        onChangeText={setSearchQuery}
        editable={!isSearchDisabled}
        className="flex-1 text-gray-300 text-xs"
      />
      <MaterialCommunityIcons name="magnify" size={18} color="#9ca3af" />
    </View>
  );
}
