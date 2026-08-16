import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { useEffect, useRef } from "react";
import { useRoomStore, Room } from "@/store/roomStore";
import { useAuthStore } from "@/store/authStore";
import RoomCard from "./RoomCard";

interface RoomListProps {
  onCreateRoom: () => void;
}

export default function RoomList({ onCreateRoom }: RoomListProps) {
  const rooms = useRoomStore((s) => s.rooms);
  const pendingScrollRoomId = useRoomStore((s) => s.pendingScrollRoomId);
  const clearRoomScroll = useRoomStore((s) => s.clearRoomScroll);
  const { user } = useAuthStore();
  const { width, height } = useWindowDimensions();
  const isPortrait = height > width;
  const listRef = useRef<FlatList<Room>>(null);

  // After joining a room the server sorts it to the top of the list; scroll
  // back up once it reaches index 0 so the user can see the room they joined.
  useEffect(() => {
    if (!pendingScrollRoomId) return;
    if (rooms[0]?.id === pendingScrollRoomId) {
      listRef.current?.scrollToOffset({ offset: 0, animated: true });
      clearRoomScroll();
    }
  }, [pendingScrollRoomId, rooms, clearRoomScroll]);

  if (rooms.length === 0) {
    return (
      <View className="flex-1 items-center justify-center gap-4">
        <Text className="text-6xl">🃏</Text>
        <Text className="text-white text-xl font-bold">No rooms open</Text>
        <Text className="text-gray-500 text-sm">
          Be the first to create one!
        </Text>
        {user && !user.isGuest && (
          <TouchableOpacity
            onPress={onCreateRoom}
            className="bg-primary-500 rounded-xl px-6 py-3 mt-2"
          >
            <Text className="text-gray-950 font-bold">+ Create Room</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <FlatList
      ref={listRef}
      data={rooms}
      keyExtractor={(item) => item.id}
      key={isPortrait ? "portrait" : "landscape"}
      horizontal={!isPortrait}
      numColumns={isPortrait ? 2 : 1}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: isPortrait ? 12 : 20,
        paddingVertical: isPortrait ? 12 : 20,
        gap: isPortrait ? 12 : 14,
      }}
      columnWrapperStyle={isPortrait ? { gap: 12 } : undefined}
      renderItem={({ item }) => (
        <View style={isPortrait ? { flex: 1 } : undefined}>
          <RoomCard room={item} isPortrait={isPortrait} />
        </View>
      )}
      ListFooterComponent={
        user && !user.isGuest ? (
          <TouchableOpacity
            onPress={onCreateRoom}
            className="bg-gray-800/50 rounded-2xl border border-dashed border-gray-600 items-center justify-center"
            style={{ width: isPortrait ? "100%" : 160, minHeight: 180 }}
          >
            <Text className="text-4xl text-gray-600 mb-2">+</Text>
            <Text className="text-gray-500 text-sm font-medium">New Room</Text>
          </TouchableOpacity>
        ) : null
      }
      ListFooterComponentStyle={{ marginLeft: 14 }}
    />
  );
}
