import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ToastAndroid,
  Platform,
  StyleSheet,
  Share,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { useEffect, useRef, useState } from "react";
import { getSocket, connectSocket } from "@/utils/socket";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuthStore } from "@/store/authStore";
import { useRoomStore, Room } from "@/store/roomStore";
import { useJCoinsStore } from "@/store/jCoinsStore";
import { soundManager } from "@/utils/sounds";
import { useRouter } from "expo-router";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/utils/axios";
import { getCardAvatarSource } from "@/utils/cardImages";

const defaultAvatar = require("../../assets/images/default-avatar.jpeg");

const PLAYER_COLORS = [
  { value: "#ef4444", textColor: "#fff" },
  { value: "#3b82f6", textColor: "#fff" },
  { value: "#22c55e", textColor: "#fff" },
  { value: "#f59e0b", textColor: "#111" },
];

// Module-level (not component state/refs) so the guard survives a RoomCard
// remount — e.g. the lobby's FlatList remounts all cards when the game
// screen's landscape orientation lock flips useWindowDimensions() globally.
// Without this, a remount resets per-instance refs and re-pushes /game/[id],
// stacking duplicate game screens on the nav stack.
const navigatedRoomIds = new Set<string>();

interface RoomCardProps {
  room: Room;
  isPortrait?: boolean;
}

export default function RoomCard({ room, isPortrait = false }: RoomCardProps) {
  const { user } = useAuthStore();
  const { t } = useLanguage();
  const { openPasswordPrompt, requestRoomScroll } = useRoomStore();
  const { toggleGetMoreModal, fetchJCoins } = useJCoinsStore();
  const router = useRouter();
  const [showLeaveWarning, setShowLeaveWarning] = useState(false);
  const [isGeneratingInvite, setIsGeneratingInvite] = useState(false);

  const hasNavigatedRef = useRef(false);
  const navigationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLeavingRef = useRef(false);

  const occupiedSlots = room.users.filter((u) => u.status !== "left").length;
  const activePlayers = room.users.filter((u) => u.status !== "left");
  const isFull = occupiedSlots >= 4;
  const isPrivate = room.status === "private";
  const isBetting = room.bet !== null && room.bet !== "classic";
  const isCreator = user && room.creatorId === user._id;

  const handleShareInvite = async () => {
    if (!room || !user || isGeneratingInvite) return;
    setIsGeneratingInvite(true);

    try {
      const { data } = await api.post("/room-invites", { roomId: room.id });
      const inviteUrl = data?.invite?.inviteUrl as string | undefined;

      if (!inviteUrl) {
        throw new Error("Failed to generate invite link");
      }

      await Share.share({
        title: "Join my JokerClash room",
        message: `Join my private room "${room.name}" in JokerClash: ${inviteUrl}`,
        url: inviteUrl,
      });
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        Alert.alert(
          "Invite Error",
          err?.response?.data?.error?.message ??
            err?.message ??
            "Could not create invite link.",
        );
      }
    } finally {
      setIsGeneratingInvite(false);
    }
  };

  const currentUserInRoom = room.users.find(
    (u) => u.id === user?._id && u.status !== "left" && !u.isBot,
  );

  const roomIsActive = room.isActive || room.isDummyRoomActive;
  const showBusyOverlay = roomIsActive && !currentUserInRoom;

  const penalty =
    room.hisht === "20"
      ? "200"
      : room.hisht === "50"
        ? "500"
        : room.hisht === "90"
          ? "900"
          : room.hisht;

  const buildUserPayload = () => {
    if (!user) return null;
    return {
      id: user._id,
      username: user.username,
      avatar: user.avatar,
      botAvatar: null,
      color: PLAYER_COLORS[Math.floor(Math.random() * PLAYER_COLORS.length)],
      isGuest: user.isGuest,
    };
  };

  useEffect(() => {
    if (!room || !user) return;
    if (isLeavingRef.current) return;
    // effect keeps re-running on every room socket update. Resetting the guard
    // in cleanup would re-push /game on each update, stacking screens until the
    // app crashes. The guard is only cleared when the user is no longer in the
    // room (see the effect below). navigatedRoomIds is module-level so this
    // also survives the component itself remounting (see declaration above).
    if (hasNavigatedRef.current || navigatedRoomIds.has(room.id)) return;

    const isEveryUserBot = room.users.every((u) => !!u.isBot);
    if (isEveryUserBot) return;

    if (
      room.isActive &&
      currentUserInRoom?.status === "active" &&
      occupiedSlots >= 4
    ) {
      if (navigationTimerRef.current) return;
      navigationTimerRef.current = setTimeout(() => {
        navigationTimerRef.current = null;
        if (
          !isLeavingRef.current &&
          !hasNavigatedRef.current &&
          !navigatedRoomIds.has(room.id)
        ) {
          hasNavigatedRef.current = true;
          navigatedRoomIds.add(room.id);
          router.replace(`/game/${room.id}` as any);
        }
      }, 1000);
    }
  }, [room, user, currentUserInRoom, occupiedSlots, router]);

  useEffect(() => {
    if (!currentUserInRoom) {
      if (navigationTimerRef.current) {
        clearTimeout(navigationTimerRef.current);
        navigationTimerRef.current = null;
      }
      hasNavigatedRef.current = false;
      navigatedRoomIds.delete(room.id);
      const timeout = setTimeout(() => {
        isLeavingRef.current = false;
      }, 1000);

      return () => clearTimeout(timeout);
    }
  }, [currentUserInRoom, room.id]);

  useEffect(() => {
    return () => {
      if (navigationTimerRef.current) clearTimeout(navigationTimerRef.current);
    };
  }, []);

  // Listen for server-side error events (same as web client Card.tsx)
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const showError = (error: string) => {
      // Only handle error for the card that triggered the request or was interacted with
      if (Platform.OS === "android") {
        ToastAndroid.show(error, ToastAndroid.SHORT);
      } else {
        Alert.alert("Error", error);
      }
    };

    // Note: socket error events are broadcast to the socket client.
    // Attaching socket.on("error") on every single RoomCard causes N handlers to fire for 1 error.
    // To prevent duplicate alerts, we attach the listener once in handleJoin or a single global store/hook.
  }, []);

  const handleJoin = async () => {
    console.log("[RoomCard] handleJoin clicked. Room ID:", room.id);
    if (!user) {
      console.log("[RoomCard] handleJoin cancelled: user is null");
      return;
    }
    if (isFull) {
      console.log("[RoomCard] handleJoin cancelled: room is full");
      return;
    }
    if (room.isActive) {
      console.log("[RoomCard] handleJoin cancelled: room is active");
      return;
    }

    isLeavingRef.current = false;

    if (user.isGuest && isBetting) {
      console.log("[RoomCard] handleJoin: Guest trying to join betting room");
      Alert.alert("Error", t("rooms", "guestsCannotBet"));
      return;
    }

    // Guests can join free rooms but cannot access registered-user stats.
    // Only fetch and validate JCoins for registered users.
    if (!user.isGuest) {
      await fetchJCoins();
      const { jCoins: currentJCoins, status } = useJCoinsStore.getState();

      if (status !== "success" || !currentJCoins) {
        Alert.alert("Error", t("rooms", "connectionFailed"));
        return;
      }

      if (currentJCoins && currentJCoins.raw < 100) {
        toggleGetMoreModal(true);
        return;
      }

      if (
        isBetting &&
        currentJCoins &&
        room.bet &&
        parseInt(room.bet, 10) > currentJCoins.raw
      ) {
        toggleGetMoreModal(true);
        return;
      }
    }

    if (isPrivate) {
      console.log(
        "[RoomCard] handleJoin: Room is private, prompting for password",
      );
      openPasswordPrompt(room.id, room.name);
      return;
    }

    let socket = getSocket();
    if (!socket) {
      console.log(
        "[RoomCard] No socket found. Creating new socket connection...",
      );
      socket = await connectSocket();
    }
    if (!socket) {
      console.log("[RoomCard] Socket creation failed!");
      Alert.alert("Error", t("rooms", "connectionFailed"));
      return;
    }

    console.log("[RoomCard] Socket state connected:", socket.connected);

    // Wait for the socket to be connected before emitting with a safety timeout
    if (!socket.connected) {
      console.log("[RoomCard] Socket not connected, waiting for connection...");
      await new Promise<void>((resolve) => {
        const timeout = setTimeout(() => {
          console.log("[RoomCard] Socket connection timeout!");
          resolve();
        }, 3000);
        socket!.on("connect", () => {
          console.log(
            "[RoomCard] Socket successfully connected within timeout",
          );
          clearTimeout(timeout);
          resolve();
        });
      });
    }

    const userData = buildUserPayload();
    if (!userData) {
      console.log("[RoomCard] Could not build user payload");
      return;
    }

    console.log("[RoomCard] Emitting joinRoom for:", user._id, userData);

    // Listen for a potential error response once for this join attempt
    const handleJoinError = (errorMsg: string) => {
      if (Platform.OS === "android") {
        ToastAndroid.show(errorMsg, ToastAndroid.SHORT);
      } else {
        Alert.alert("Error", errorMsg);
      }
    };

    socket.once("error", handleJoinError);
    // The joined room sorts to the top of the lobby — scroll up to reveal it.
    requestRoomScroll(room.id);
    socket.emit("joinRoom", room.id, user._id, userData);
  };

  const handleLeave = () => {
    if (room.isActive) {
      // Show warning if room is active
      setShowLeaveWarning(true);
    } else {
      // Leave immediately if not active
      confirmLeave();
    }
  };

  const confirmLeave = () => {
    if (!user) return;
    const socket = getSocket();
    if (!socket) return;

    isLeavingRef.current = true;

    if (room.isActive) {
      socket.emit("updateUserStatus", room.id, user._id, "left");
    } else {
      socket.emit("leaveRoom", room.id, user._id);
    }
    soundManager.stopAll();
    soundManager.setMuted(false);
    setShowLeaveWarning(false);
  };

  const handleContinue = () => {
    if (!user || !currentUserInRoom) return;
    getSocket()?.emit("updateUserStatus", room.id, user._id, "active");
    isLeavingRef.current = false;
    hasNavigatedRef.current = true;
    navigatedRoomIds.add(room.id);
    router.replace(`/game/${room.id}` as any);
  };

  return (
    <>
      <View
        className="bg-gray-800 rounded-2xl overflow-hidden border border-gray-700 relative"
        style={{
          width: isPortrait ? "100%" : 160,
          opacity: showBusyOverlay ? 0.35 : 1,
        }}
      >
        {/* Busy Overlay */}
        {showBusyOverlay && (
          <View
            className="absolute inset-0 items-center justify-center z-10"
            style={{ backgroundColor: "rgba(0,0,0,0.85)" }}
          >
            <Text className="text-white font-extrabold text-lg tracking-wide">
              {t("rooms", "busy")}
            </Text>
          </View>
        )}

        {/* Card header - Type and Status indicators */}
        <View className="bg-gray-700 px-3 py-2 flex-row items-center justify-between">
          <View
            className="px-2 py-0.5 rounded-full"
            style={{
              backgroundColor: room.type === "classic" ? "#854d0e" : "#1e3a5f",
            }}
          >
            <Text className="text-xs font-semibold text-white capitalize">
              {room.type === "classic"
                ? t("rooms", "classic")
                : t("rooms", "nines")}
            </Text>
          </View>
          <View className="flex-row items-center gap-1.5">
            {isPrivate && (
              <MaterialCommunityIcons name="lock" size={12} color="#d1d5db" />
            )}
            {!isPrivate && (
              <MaterialCommunityIcons name="earth" size={12} color="#d1d5db" />
            )}
            {isBetting && (
              <MaterialCommunityIcons name="cash" size={12} color="#fbbf24" />
            )}
            {isPrivate && isCreator && !room.isActive && (
              <TouchableOpacity
                onPress={handleShareInvite}
                disabled={isGeneratingInvite}
                className="ml-1 p-0.5"
                accessibilityRole="button"
                accessibilityLabel="Share private room invite"
              >
                {isGeneratingInvite ? (
                  <ActivityIndicator size="small" color="#98fbcb" />
                ) : (
                  <MaterialCommunityIcons
                    name="share-variant-outline"
                    size={14}
                    color="#98fbcb"
                  />
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Room name */}
        <View className="px-3 pt-3 pb-2">
          <Text className="text-white font-bold text-sm" numberOfLines={2}>
            {room.name}
          </Text>
        </View>

        {/* Player slots — 2×2 grid */}
        <View className="px-3 pb-2 gap-2">
          {[
            [0, 1],
            [2, 3],
          ].map((pair, rowIdx) => (
            <View key={rowIdx} className="flex-row gap-2 justify-center">
              {pair.map((i) => {
                const player = activePlayers[i];
                const avatarSource = player
                  ? getCardAvatarSource(player)
                  : defaultAvatar;

                return (
                  <View
                    key={i}
                    style={{
                      width: 55,
                      height: 55,
                      borderRadius: 30,
                      backgroundColor: player?.color?.value ?? "#374151",
                      borderWidth: 2,
                      borderColor: "#4b5563",
                      overflow: "visible",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative",
                    }}
                  >
                    {player ? (
                      <>
                        <Image
                          source={avatarSource}
                          style={{ width: 50, height: 50, borderRadius: 25 }}
                          contentFit="cover"
                        />
                        {player.isBot ? (
                          <View style={styles.botBadge}>
                            <MaterialCommunityIcons
                              name="robot"
                              size={11}
                              color="#ffffff"
                            />
                          </View>
                        ) : null}
                      </>
                    ) : (
                      <Text
                        style={{
                          fontSize: 14,
                          color: "#6b7280",
                          fontWeight: "600",
                        }}
                      ></Text>
                    )}
                  </View>
                );
              })}
            </View>
          ))}
        </View>

        {/* Room Info - Bet, Chat, Penalty */}
        <View className="px-3 pb-2 gap-1">
          {isBetting && room.bet && (
            <View className="flex-row items-center gap-1">
              <MaterialCommunityIcons name="cash" size={12} color="#fbbf24" />
              <Text className="text-xs text-gray-400">{t("rooms", "bet")}</Text>
              <Text className="text-xs text-primary-400 font-semibold">
                {room.bet}
              </Text>
            </View>
          )}
          <View className="flex-row items-center gap-1">
            <MaterialCommunityIcons
              name="message-text-outline"
              size={12}
              color="#9ca3af"
            />
            <Text className="text-xs text-gray-400">{t("rooms", "chat")}</Text>
            <Text className="text-xs text-primary-400 font-semibold">
              {room.hasChat ? t("rooms", "on") : t("rooms", "off")}
            </Text>
          </View>
          <View className="flex-row items-center gap-1">
            <MaterialCommunityIcons name="cash" size={12} color="#e41639" />
            <Text className="text-xs text-gray-400">
              {t("rooms", "penalty")}
            </Text>
            <Text className="text-xs text-red-400 font-semibold">
              {penalty}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="px-3 pb-3 gap-2">
          {isPrivate && isCreator && !room.isActive && (
            <TouchableOpacity
              onPress={handleShareInvite}
              disabled={isGeneratingInvite}
              className="py-1.5 rounded-lg bg-gray-700/80 border border-primary-500/40 flex-row items-center justify-center gap-1.5"
            >
              {isGeneratingInvite ? (
                <ActivityIndicator size="small" color="#98fbcb" />
              ) : (
                <>
                  <MaterialCommunityIcons
                    name="share-variant-outline"
                    size={14}
                    color="#98fbcb"
                  />
                  <Text className="text-xs font-semibold text-primary-400">
                    Share Link
                  </Text>
                </>
              )}
            </TouchableOpacity>
          )}

          {!currentUserInRoom && !room.isActive && (
            <TouchableOpacity
              onPress={handleJoin}
              disabled={isFull}
              className={`py-2 rounded-lg ${
                isFull ? "bg-gray-600" : "bg-primary-500"
              }`}
            >
              <Text
                className={`text-center font-semibold ${
                  isFull ? "text-gray-400" : "text-gray-950"
                }`}
              >
                {isFull ? t("rooms", "full") : t("rooms", "join")}
              </Text>
            </TouchableOpacity>
          )}

          {currentUserInRoom && !room.isActive && (
            <TouchableOpacity
              onPress={handleLeave}
              className="py-2 rounded-lg bg-red-900/30 border border-red-800"
            >
              <Text className="text-center font-semibold text-red-400">
                {t("rooms", "leave")}
              </Text>
            </TouchableOpacity>
          )}

          {currentUserInRoom && room.isActive && (
            <View className="gap-2">
              <TouchableOpacity
                onPress={handleContinue}
                className="py-2 rounded-lg bg-primary-500"
              >
                <Text className="text-center font-semibold text-gray-950">
                  {t("rooms", "continuePlaying")}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleLeave}
                className="py-2 rounded-lg bg-red-900/30 border border-red-800"
              >
                <Text className="text-center font-semibold text-red-400">
                  {t("rooms", "leave")}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Slot count indicator */}
        <View className="px-3 pb-2">
          <Text className="text-xs text-gray-400 text-center">
            {occupiedSlots}/4 {t("rooms", "players")}
          </Text>
        </View>

        {/* Leave Warning Modal — covers the card itself */}
        {showLeaveWarning && (
          <View
            className="absolute inset-0 rounded-2xl items-center justify-center z-50 px-3"
            style={{ backgroundColor: "rgba(0,0,0,0.85)" }}
          >
            <Text className="text-white text-base font-bold mb-2 text-center">
              {t("rooms", "leaveRoom")}
            </Text>
            <Text className="text-gray-400 text-xs text-center mb-4">
              {t("rooms", "gameInProgress")}
            </Text>
            <Text className="text-gray-500 text-[10px] text-center mb-4 leading-tight">
              {t("rooms", "cannotReturn")}
            </Text>
            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => setShowLeaveWarning(false)}
                className="flex-1 py-2 rounded-lg bg-gray-800 border border-gray-700"
              >
                <Text className="text-center font-semibold text-gray-400 text-xs">
                  {t("rooms", "cancel")}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={confirmLeave}
                className="flex-1 py-2 rounded-lg bg-red-600"
              >
                <Text className="text-center font-semibold text-white text-xs">
                  {t("rooms", "leave")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  botBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#0ea5e9",
    borderWidth: 1.5,
    borderColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
});
