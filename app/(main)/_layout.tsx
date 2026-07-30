import "@/global.css";
import { createContext, useContext, useState } from "react";
import { View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Slot, Redirect } from "expo-router";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import Filters from "@/components/rooms/Filters";
import { useAuthStore } from "@/store/authStore";

interface MainContextValue {
  isCreateRoomOpen: boolean;
  openCreateRoom: () => void;
  closeCreateRoom: () => void;
}

const MainContext = createContext<MainContextValue>({
  isCreateRoomOpen: false,
  openCreateRoom: () => {},
  closeCreateRoom: () => {},
});

export function useMainContext() {
  return useContext(MainContext);
}

export default function MainLayout() {
  const [isCreateRoomOpen, setIsCreateRoomOpen] = useState(false);
  const user = useAuthStore((s) => s.user);
  const { width, height } = useWindowDimensions();
  const isPortrait = height > width;

  // Hydration is already complete here (gated in the root layout). If there is
  // no user, the session is gone — send the player back to the auth screen
  // instead of rendering the lobby with a missing user.
  if (!user) {
    return <Redirect href={"/auth" as any} />;
  }

  return (
    <MainContext.Provider
      value={{
        isCreateRoomOpen,
        openCreateRoom: () => setIsCreateRoomOpen(true),
        closeCreateRoom: () => setIsCreateRoomOpen(false),
      }}
    >
      <View style={{ flex: 1, backgroundColor: "#000" }}>
        <SafeAreaView
          edges={["top", "bottom", "left", "right"]}
          style={{ flex: 1 }}
        >
          <View
            className={`flex-1 bg-gray-950 ${isPortrait ? "flex-col" : "flex-row"}`}
          >
            {!isPortrait && <Sidebar />}
            <View className="flex-1 flex-col relative">
              <Header onCreateRoom={() => setIsCreateRoomOpen(true)} />
              <Filters />
              <Slot />
            </View>
            {isPortrait && <Sidebar />}
          </View>
        </SafeAreaView>
      </View>
    </MainContext.Provider>
  );
}
