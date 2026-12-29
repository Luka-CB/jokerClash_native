import { useRooms } from "@/hooks/useRooms";
import { useMainContext } from "./_layout";
import { useRoomStore } from "@/store/roomStore";
import { useState } from "react";
import { View } from "react-native";
import CommunityBanner from "@/components/community/CommunityBanner";
import RoomList from "@/components/rooms/RoomList";
import CreateRoomModal from "@/components/rooms/CreateRoomModal";
import JoinPrivateRoomModal from "@/components/rooms/JoinPrivateRoomModal";
import CommunityModal from "@/components/community/CommunityModal";

export default function LobbyScreen() {
  useRooms();

  const { isCreateRoomOpen, openCreateRoom, closeCreateRoom } =
    useMainContext();

  const rooms = useRoomStore((s) => s.rooms);

  const [communityOpen, setCommunityOpen] = useState(false);

  const openCommunity = () => {
    setCommunityOpen(true);
  };

  const closeCommunity = () => {
    setCommunityOpen(false);
  };

  return (
    <View className="flex-1 bg-gray-950">
      {rooms.length > 0 && <CommunityBanner onSubscribe={openCommunity} />}

      <RoomList onCreateRoom={openCreateRoom} onSubscribe={openCommunity} />

      <CreateRoomModal visible={isCreateRoomOpen} onClose={closeCreateRoom} />

      <JoinPrivateRoomModal />

      <CommunityModal visible={communityOpen} onClose={closeCommunity} />
    </View>
  );
}
