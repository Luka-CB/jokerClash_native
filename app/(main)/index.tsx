import { View } from "react-native";
import { useRooms } from "@/hooks/useRooms";
import { useRoomStore } from "@/store/roomStore";
import { useMainContext } from "./_layout";
import RoomList from "@/components/rooms/RoomList";
import CreateRoomModal from "@/components/rooms/CreateRoomModal";
import JoinPrivateRoomModal from "@/components/rooms/JoinPrivateRoomModal";

export default function LobbyScreen() {
  useRooms(); // subscribe to live room updates via socket

  const { isCreateRoomOpen, openCreateRoom, closeCreateRoom } =
    useMainContext();
  const passwordPrompt = useRoomStore((s) => s.passwordPrompt);

  return (
    <View className="flex-1 bg-gray-950">
      <RoomList onCreateRoom={openCreateRoom} />

      <CreateRoomModal visible={isCreateRoomOpen} onClose={closeCreateRoom} />

      <JoinPrivateRoomModal />
    </View>
  );
}
