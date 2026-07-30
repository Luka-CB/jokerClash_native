import { create } from "zustand";
import * as SecureStore from "expo-secure-store";

const HIDE_DUMMY_KEY = "hideDummyRooms";

interface FilterStore {
  checkedFilters: {
    classic: boolean;
    nines: boolean;
    betting: boolean;
    public: boolean;
    private: boolean;
    chat: boolean;
    penalties: {
      "200": boolean;
      "500": boolean;
      "900": boolean;
    };
    hideDummyRooms: boolean;
  };
  setCheckedFilters: (filters: FilterStore["checkedFilters"]) => void;
  showFilterOptions: boolean;
  toggleFilterOptions: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const useFilterStore = create<FilterStore>((set) => ({
  checkedFilters: {
    classic: false,
    nines: false,
    betting: false,
    public: false,
    private: false,
    chat: false,
    penalties: {
      "200": false,
      "500": false,
      "900": false,
    },
    hideDummyRooms: false,
  },
  setCheckedFilters: (filters) => {
    SecureStore.setItemAsync(
      HIDE_DUMMY_KEY,
      String(filters.hideDummyRooms),
    ).catch(() => {});
    set({ checkedFilters: filters });
  },
  showFilterOptions: false,
  toggleFilterOptions: () =>
    set((state) => ({ showFilterOptions: !state.showFilterOptions })),
  searchQuery: "",
  setSearchQuery: (query) => set({ searchQuery: query }),
}));

// Hydrate the persisted preference once on app start
SecureStore.getItemAsync(HIDE_DUMMY_KEY)
  .then((val) => {
    if (val === "true") {
      useFilterStore.setState((state) => ({
        checkedFilters: { ...state.checkedFilters, hideDummyRooms: true },
      }));
    }
  })
  .catch(() => {});

export default useFilterStore;
