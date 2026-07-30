import { create } from "zustand";
import apiClient from "@/utils/axios";

interface RatingStore {
  status: "idle" | "loading" | "success" | "failed";
  rating: {
    value: number;
    trend: "up" | "down" | "stable";
  } | null;

  fetchRating: () => Promise<void>;
  clearRating: () => void;
}

export const useRatingStore = create<RatingStore>((set) => ({
  status: "idle",
  rating: null,

  fetchRating: async () => {
    set({ status: "loading" });
    try {
      const { data } = await apiClient.get("/stats/get-rating");
      set({
        rating: { value: data.rating, trend: data.trend },
        status: "success",
      });
    } catch {
      set({ status: "failed" });
    }
  },

  clearRating: () => set({ rating: null, status: "idle" }),
}));
