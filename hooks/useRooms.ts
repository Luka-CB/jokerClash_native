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
  const { checkedFilters, searchQuery } = useFilterStore();

  useEffect(() => {
    let mounted = true;
    let activeSocket: ReturnType<typeof getSocket> = null;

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

    const handleReconnect = () => {
      const latest = useFilterStore.getState();
      const q = latest.searchQuery.trim();

      if (q) {
        activeSocket?.emit("searchRooms", q, latest.checkedFilters);
      } else {
        activeSocket?.emit("getRooms", latest.checkedFilters);
      }
    };

    connectSocket().then((socket) => {
      if (!mounted) return;

      activeSocket = socket;
      socket.on("getRooms", handleRooms);
      socket.on("usersOnline", handleUsersOnline);
      socket.io.on("reconnect", handleReconnect);

      const initialQuery = useFilterStore.getState().searchQuery.trim();
      if (initialQuery) {
        socket.emit("searchRooms", initialQuery, checkedFilters);
      } else {
        socket.emit("getRooms", checkedFilters);
      }
    });

    return () => {
      mounted = false;
      if (activeSocket) {
        activeSocket.off("getRooms", handleRooms);
        activeSocket.off("usersOnline", handleUsersOnline);
        activeSocket.io.off("reconnect", handleReconnect);
      }
    };
  }, [setRooms, setUsersOnline, checkedFilters]);

  // Re-fetch rooms when filters change
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const q = searchQuery.trim();
    if (q) {
      socket.emit("searchRooms", q, checkedFilters);
    } else {
      socket.emit("getRooms", checkedFilters);
    }
  }, [checkedFilters, searchQuery]);
}
