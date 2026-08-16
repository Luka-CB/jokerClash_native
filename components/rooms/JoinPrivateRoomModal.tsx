import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from "react-native";
import { getSocket } from "@/utils/socket";
import { useAuthStore } from "@/store/authStore";
import { useRoomStore } from "@/store/roomStore";

const PLAYER_COLORS = [
  { value: "#ef4444", textColor: "#fff" },
  { value: "#3b82f6", textColor: "#fff" },
  { value: "#22c55e", textColor: "#fff" },
  { value: "#f59e0b", textColor: "#111" },
];

export default function JoinPrivateRoomModal() {
  const { user } = useAuthStore();
  const { passwordPrompt, closePasswordPrompt, requestRoomScroll } =
    useRoomStore();

  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    setPassword("");
    setError(null);
    setIsSubmitting(false);
    closePasswordPrompt();
  };

  const handleJoin = () => {
    if (!user || !passwordPrompt) return;
    if (!password.trim()) {
      setError("Please enter the room password.");
      return;
    }

    const socket = getSocket();
    if (!socket) {
      setError("Not connected to server. Please try again.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const userData = {
      id: user._id,
      username: user.username,
      avatar: user.avatar,
      botAvatar: null,
      color: PLAYER_COLORS[Math.floor(Math.random() * PLAYER_COLORS.length)],
      isGuest: user.isGuest,
    };

    requestRoomScroll(passwordPrompt.roomId);
    socket.emit("joinRoom", passwordPrompt.roomId, user._id, userData, {
      password: password.trim(),
    });

    // Optimistically close — server will emit an error event if wrong password
    setIsSubmitting(false);
    handleClose();
  };

  return (
    <Modal
      visible={!!passwordPrompt}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <TouchableOpacity
        className="flex-1 bg-black/60 items-center justify-center"
        activeOpacity={1}
        onPress={handleClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          className="bg-gray-900 rounded-2xl border border-gray-700 w-80"
        >
          {/* Header */}
          <View className="flex-row items-center justify-between px-6 pt-5 pb-4 border-b border-gray-800">
            <View>
              <Text className="text-white text-lg font-bold">
                Private Room 🔒
              </Text>
              {passwordPrompt && (
                <Text
                  className="text-gray-400 text-xs mt-0.5"
                  numberOfLines={1}
                >
                  {passwordPrompt.roomName}
                </Text>
              )}
            </View>
            <TouchableOpacity
              onPress={handleClose}
              className="w-8 h-8 items-center justify-center rounded-full bg-gray-800"
            >
              <Text className="text-gray-400 text-base">✕</Text>
            </TouchableOpacity>
          </View>

          <View className="px-6 py-5 gap-4">
            {error && (
              <View className="bg-red-900/50 border border-red-700 rounded-lg px-4 py-3">
                <Text className="text-red-300 text-sm">{error}</Text>
              </View>
            )}

            <TextInput
              className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
              placeholder="Enter password..."
              placeholderTextColor="#6b7280"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoFocus
              onSubmitEditing={handleJoin}
              returnKeyType="go"
            />

            <TouchableOpacity
              onPress={handleJoin}
              disabled={isSubmitting}
              className="bg-primary-500 rounded-xl py-3 items-center"
            >
              {isSubmitting ? (
                <ActivityIndicator color="#111827" />
              ) : (
                <Text className="text-gray-950 font-bold text-base">
                  Join Room
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}
