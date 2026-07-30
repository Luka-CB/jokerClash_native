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
  // Actions
  setRooms: (rooms: Room[], totalCount?: number) => void;
  openPasswordPrompt: (roomId: string, roomName: string) => void;
  closePasswordPrompt: () => void;
}

export const useRoomStore = create<RoomState>((set) => ({
  rooms: [],
  totalRoomsCount: 0,
  passwordPrompt: null,

  setRooms: (rooms, totalCount) =>
    set({ rooms, totalRoomsCount: totalCount ?? rooms.length }),

  openPasswordPrompt: (roomId, roomName) =>
    set({ passwordPrompt: { roomId, roomName } }),

  closePasswordPrompt: () => set({ passwordPrompt: null }),
}));
