import { create } from "zustand";
import apiClient from "@/utils/axios";

interface JCoinsBalance {
  value: string;
  raw: number;
}

interface JCoinsStore {
  status: "idle" | "loading" | "success" | "failed";
  jCoins: JCoinsBalance | null;
  fetchJCoins: () => Promise<void>;
  clearJCoins: () => void;
}

export const useJCoinsStore = create<JCoinsStore>((set) => ({
  status: "idle",
  jCoins: null,

  fetchJCoins: async () => {
    set({ status: "loading" });
    try {
      const { data } = await apiClient.get("/stats/get-jCoins");
      set({
        jCoins: { value: data.jCoins, raw: data.rawJCoins },
        status: "success",
      });
    } catch {
      set({ status: "failed" });
    }
  },

  clearJCoins: () => set({ jCoins: null, status: "idle" }),
}));
