import { useEffect } from "react";
import { connectSocket, getSocket } from "@/utils/socket";
import { useRoomStore, Room } from "@/store/roomStore";
import { useAuthStore } from "@/store/authStore";
import useFilterStore from "@/store/filterStore";

interface GetRoomsPayload {
  rooms: Room[];
  totalRoomsCount: number;
}

export function useRooms() {
  const setRooms = useRoomStore((s) => s.setRooms);
  const setUsersOnline = useAuthStore((s) => s.setUsersOnline);
  const { checkedFilters } = useFilterStore();

  useEffect(() => {
    let mounted = true;

    connectSocket().then((socket) => {
      if (!mounted) return;

      const handleRooms = (payload: GetRoomsPayload) => {
        if (mounted) {
          setRooms(payload.rooms, payload.totalRoomsCount);
        }
      };

      const handleUsersOnline = (users: string[]) => {
        if (mounted) {
          setUsersOnline(users);
        }
      };

      socket.on("getRooms", handleRooms);
      socket.on("usersOnline", handleUsersOnline);
      socket.emit("getRooms");

      return () => {
        socket.off("getRooms", handleRooms);
        socket.off("usersOnline", handleUsersOnline);
      };
    });

    return () => {
      mounted = false;
    };
  }, [setRooms, setUsersOnline]);

  // Re-fetch rooms when filters change
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.emit("getRooms", checkedFilters);
  }, [checkedFilters]);
}
