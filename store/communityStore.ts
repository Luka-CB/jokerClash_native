import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const REQUEST_TTL = 15 * 60 * 1000;
export const CONFIRMED_TTL = 30 * 24 * 60 * 60 * 1000;
export const DISMISS_TTL = 7 * 24 * 60 * 60 * 1000;

interface CommunityStore {
  requestedAt: number;
  confirmedAt: number;
  markConfirmed: () => void;
  dismissedAt: number;
  hydrated: boolean;

  markRequested: () => void;
  dismissBanner: () => void;
  resetCommunityState: () => void;
  setHydrated: (value: boolean) => void;
}

export const useCommunityStore = create<CommunityStore>()(
  persist(
    (set) => ({
      confirmedAt: 0,
      requestedAt: 0,
      dismissedAt: 0,
      hydrated: false,

      markRequested: () => set({ requestedAt: Date.now() }),

      markConfirmed: () => set({ confirmedAt: Date.now(), requestedAt: 0 }),

      dismissBanner: () => set({ dismissedAt: Date.now() }),

      resetCommunityState: () =>
        set({
          confirmedAt: 0,
      requestedAt: 0,
          dismissedAt: 0,
        }),

      setHydrated: (value) => set({ hydrated: value }),
    }),
    {
      name: "jokerclash:community-state",

      storage: createJSONStorage(() => AsyncStorage),

      partialize: (state) => ({
        confirmedAt: state.confirmedAt,
        requestedAt: state.requestedAt,
        dismissedAt: state.dismissedAt,
      }),

      onRehydrateStorage: (state) => {
        return () => {
          state.setHydrated(true);
        };
      },
    },
  ),
);
