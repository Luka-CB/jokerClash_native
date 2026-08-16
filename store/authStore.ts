import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import apiClient from "@/utils/axios";
import { disconnectSocket } from "@/utils/socket";

export interface UserData {
  _id: string;
  username: string;
  originalUsername: string;
  avatar: string | null;
  email: string;
  gender: string | null;
  isVerified: boolean;
  isAdmin: boolean;
  isGuest: boolean;
}

interface AuthState {
  user: UserData | null;
  isLoading: boolean;
  usersOnline: string[];
  // Actions
  hydrate: () => Promise<void>;
  signin: (username: string, password: string) => Promise<UserData>;
  signup: (data: {
    firstName?: string;
    lastName?: string;
    username: string;
    email: string;
    avatar?: string;
    gender: string;
    password: string;
  }) => Promise<UserData>;
  guest: () => Promise<void>;
  setUser: (user: UserData | null) => void;
  logout: () => Promise<void>;
  setUsersOnline: (users: string[]) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  usersOnline: [],

  hydrate: async () => {
    set({ isLoading: true });
    try {
      const sid = await SecureStore.getItemAsync("sid");
      if (!sid) {
        console.log("⚠ No session ID found during hydration");
        set({ user: null, isLoading: false });
        return;
      }
      console.log("✓ Session ID found, validating...");
      // Verify the session is still valid and get user data
      const response = await apiClient.get<UserData>("/users/session-user");
      console.log("✓ Session valid, user restored:", response.data.username);
      set({ user: response.data, isLoading: false });
    } catch (error) {
      // Session expired or invalid — clear stored sid
      console.log("✗ Session invalid, clearing:", error);
      await SecureStore.deleteItemAsync("sid");
      set({ user: null, isLoading: false });
    }
  },

  signin: async (username, password) => {
    disconnectSocket();
    const response = await apiClient.post<UserData & { sessionId?: string }>(
      "/auth/signin",
      { username, password },
    );
    // Save sessionId if present in response
    if (response.data.sessionId) {
      await SecureStore.setItemAsync("sid", response.data.sessionId);
      console.log("✓ Session ID saved from signin response");
    }
    set({ user: response.data });
    return response.data;
  },

  signup: async (data) => {
    disconnectSocket();
    const response = await apiClient.post<{
      success: boolean;
      data: UserData;
      sessionId?: string;
    }>("/auth/signup", data);
    // Save sessionId if present in response
    if (response.data.sessionId) {
      await SecureStore.setItemAsync("sid", response.data.sessionId);
      console.log("✓ Session ID saved from signup response");
    }
    set({ user: response.data.data });
    return response.data.data;
  },

  guest: async () => {
    disconnectSocket();
    const response = await apiClient.post<UserData & { sessionId?: string }>(
      "/auth/guest",
    );
    // Save sessionId if present in response
    if (response.data.sessionId) {
      await SecureStore.setItemAsync("sid", response.data.sessionId);
      console.log("✓ Session ID saved from guest response");
    }
    set({ user: response.data });
  },

  setUser: (user) => set({ user }),

  logout: async () => {
    disconnectSocket();
    try {
      await apiClient.get("/auth/logout");
    } catch {
      // Ignore errors — clear locally regardless
    }
    await SecureStore.deleteItemAsync("sid");
    set({ user: null });
  },

  setUsersOnline: (users: string[]) => set({ usersOnline: users }),
}));
