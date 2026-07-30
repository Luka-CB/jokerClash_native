import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Switch,
  Animated,
  Easing,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import useFilterStore from "@/store/filterStore";
import { connectSocket, getSocket } from "@/utils/socket";
import { useLanguage } from "@/context/LanguageContext";

export default function BotIndicator() {
  const { checkedFilters, setCheckedFilters } = useFilterStore();
  const { t } = useLanguage();
  const [showBotInfo, setShowBotInfo] = useState(false);
  const pulse = useRef(new Animated.Value(0)).current;

  const simulationOn = !checkedFilters.hideDummyRooms;

  useEffect(() => {
    if (!simulationOn) {
      pulse.stopAnimation();
      pulse.setValue(0);
      return;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();
    return () => animation.stop();
  }, [pulse, simulationOn]);

  // Sync persisted preference to the server once the socket connects
  useEffect(() => {
    connectSocket().then((socket) => {
      socket.emit("setSimulationPreference", !checkedFilters.hideDummyRooms);
      if (checkedFilters.hideDummyRooms) {
        socket.emit("getRooms", checkedFilters);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleSimulation = () => {
    const next = {
      ...checkedFilters,
      hideDummyRooms: !checkedFilters.hideDummyRooms,
    };
    setCheckedFilters(next);
    const socket = getSocket();
    socket?.emit("getRooms", next);
    socket?.emit("setSimulationPreference", !next.hideDummyRooms);
  };

  return (
    <>
      <TouchableOpacity
        onPress={() => setShowBotInfo((p) => !p)}
        activeOpacity={0.7}
        className="flex-row items-center gap-1 rounded-lg px-2 py-1.5"
      >
        <View className="w-6 h-6 items-center justify-center">
          <MaterialCommunityIcons
            name="robot"
            size={20}
            color={simulationOn ? "#09d5a5" : "#555"}
          />
          <Animated.View
            pointerEvents="none"
            className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border border-success-400"
            style={{
              opacity: pulse.interpolate({
                inputRange: [0, 1],
                outputRange: [0.75, 0],
              }),
              transform: [
                {
                  scale: pulse.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.7, 2.2],
                  }),
                },
              ],
            }}
          />
          <View
            className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ${
              simulationOn ? "bg-success-400" : "bg-gray-600"
            }`}
          />
        </View>
        <MaterialCommunityIcons
          name={showBotInfo ? "chevron-up" : "chevron-down"}
          size={16}
          color={showBotInfo ? "#09d5a5" : "#888"}
        />
      </TouchableOpacity>

      <Modal
        visible={showBotInfo}
        animationType="fade"
        transparent
        onRequestClose={() => setShowBotInfo(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowBotInfo(false)}
          className="flex-1 bg-black/70 items-center justify-center p-6"
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => {}}
            className="bg-gray-900 rounded-2xl border border-gray-800 w-full max-w-md p-5"
          >
            <View className="flex-row items-center gap-2.5 mb-3.5">
              <MaterialCommunityIcons name="robot" size={20} color="#09d5a5" />
              <Text className="text-white text-base font-semibold">
                {t("bot", "title")}
              </Text>
            </View>

            <View className="gap-2 mb-4">
              <Text className="text-gray-400 text-xs leading-5">
                {t("bot", "p1")}
              </Text>
              <Text className="text-gray-400 text-xs leading-5">
                {t("bot", "p2")}
              </Text>
              <Text className="text-gray-400 text-xs leading-5">
                {t("bot", "p3")}
              </Text>
              <Text className="text-gray-400 text-xs leading-5">
                {t("bot", "p4")}
              </Text>
            </View>

            <View className="flex-row items-center justify-between pt-3.5 border-t border-gray-800">
              <View>
                <Text className="text-gray-200 text-xs font-medium">
                  {simulationOn ? t("bot", "active") : t("bot", "off")}
                </Text>
                <Text className="text-gray-500 text-[11px] mt-0.5">
                  {simulationOn ? t("bot", "activeSub") : t("bot", "offSub")}
                </Text>
              </View>

              <Switch
                value={simulationOn}
                onValueChange={toggleSimulation}
                trackColor={{ false: "#3a3d45", true: "#09d5a5" }}
                thumbColor="#fff"
              />
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
}
