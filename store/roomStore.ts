import { create } from "zustand";

export interface RoomUser {
  id: string;
  username: string;
  status: "active" | "busy" | "inactive" | "left";
  isBot?: boolean;
  isGuest?: boolean;
  avatar: string | null;
  botAvatar: string | null;
  color: { value: string; textColor: string };
}

export interface Room {
  id: string;
  name: string;
  creatorId?: string | null;
  selectedDeckId?: string;
  password: string | null;
  bet: string | null;
  type: "classic" | "nines";
  status: "public" | "private";
  hasChat?: boolean;
  isActive?: boolean;
  isDummyRoom?: boolean;
  isDummyRoomActive?: boolean;
  hisht: string;
  createdAt: Date;
  users: RoomUser[];
}

interface PasswordPrompt {
  roomId: string;
  roomName: string;
}

interface RoomState {
  rooms: Room[];
  totalRoomsCount: number;
  passwordPrompt: PasswordPrompt | null;
  // When the user joins a room it sorts to the top of the lobby list; this id
  // tells RoomList to scroll back to the top once that room reaches index 0.
  pendingScrollRoomId: string | null;
  // Actions
  setRooms: (rooms: Room[], totalCount?: number) => void;
  openPasswordPrompt: (roomId: string, roomName: string) => void;
  closePasswordPrompt: () => void;
  requestRoomScroll: (roomId: string) => void;
  clearRoomScroll: () => void;
}

export const useRoomStore = create<RoomState>((set) => ({
  rooms: [],
  totalRoomsCount: 0,
  passwordPrompt: null,
  pendingScrollRoomId: null,

  setRooms: (rooms, totalCount) =>
    set({ rooms, totalRoomsCount: totalCount ?? rooms.length }),

  openPasswordPrompt: (roomId, roomName) =>
    set({ passwordPrompt: { roomId, roomName } }),

  closePasswordPrompt: () => set({ passwordPrompt: null }),

  requestRoomScroll: (roomId) => set({ pendingScrollRoomId: roomId }),

  clearRoomScroll: () => set({ pendingScrollRoomId: null }),
}));
