import { create } from "zustand";
import apiClient from "@/utils/axios";

interface JCoinsBalance {
  value: string;
  raw: number;
}

interface DailyFreeClaimState {
  amount: number;
  canClaim: boolean;
  nextClaimAt: string | null;
  msRemaining: number;
}

interface JCoinsStore {
  status: "idle" | "loading" | "success" | "failed";
  jCoins: JCoinsBalance | null;
  fetchJCoins: () => Promise<void>;
  clearJCoins: () => void;

  isGetMoreModalOpen: boolean;
  hasWarning?: boolean;
  toggleGetMoreModal: (withWarning?: boolean) => void;

  dailyClaimStatus: "idle" | "loading" | "success" | "failed";
  dailyClaim: DailyFreeClaimState | null;
  fetchDailyClaimStatus: () => Promise<void>;
  claimDailyFreeJCoins: () => Promise<number | null>;
}

export const useJCoinsStore = create<JCoinsStore>((set) => ({
  status: "idle",
  jCoins: null,
  isGetMoreModalOpen: false,
  hasWarning: false,
  dailyClaimStatus: "idle",
  dailyClaim: null,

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

  toggleGetMoreModal: (withWarning?: boolean) =>
    set((state) => ({
      isGetMoreModalOpen: !state.isGetMoreModalOpen,
      hasWarning: withWarning || false,
    })),

  fetchDailyClaimStatus: async () => {
    set({ dailyClaimStatus: "loading" });
    try {
      const { data } = await apiClient.get("/stats/daily-free-claim/status");
      set({
        dailyClaimStatus: "success",
        dailyClaim: {
          amount: data.claim.amount,
          canClaim: data.claim.canClaim,
          nextClaimAt: data.claim.nextClaimAt,
          msRemaining: data.claim.msRemaining,
        },
        jCoins: data.jCoins,
      });
    } catch (error) {
      console.error("Failed to fetch daily claim status:", error);
      set({ dailyClaimStatus: "failed" });
    }
  },

  claimDailyFreeJCoins: async () => {
    try {
      const { data } = await apiClient.post("/stats/daily-free-claim");
      set({
        jCoins: data.jCoins,
        dailyClaimStatus: "success",
        dailyClaim: {
          amount: data.reward.amount,
          canClaim: data.claim.canClaim,
          nextClaimAt: data.claim.nextClaimAt,
          msRemaining: data.claim.msRemaining,
        },
      });
      return data.reward.amount as number;
    } catch (error) {
      console.error("Failed to claim daily free JCoins:", error);
      return null;
    }
  },
}));
