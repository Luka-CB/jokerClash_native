import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ChatMessage } from "@/utils/gameTypes";
import { getAvatarSource } from "@/utils/cardImages";

interface GameChatProps {
  messages: ChatMessage[];
  closeChat: () => void;
  sendMessage: (content: string) => void;
  title: string;
  emptyLabel: string;
  placeholder: string;
  sendLabel: string;
  onInputFocus?: () => void;
  onInputBlur?: () => void;
}

const GameChat: React.FC<GameChatProps> = ({
  messages,
  closeChat,
  sendMessage,
  title,
  emptyLabel,
  placeholder,
  sendLabel,
  onInputFocus,
  onInputBlur,
}) => {
  const [message, setMessage] = useState("");
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 50);

    return () => clearTimeout(timeout);
  }, [messages]);

  const normalizedMessages = useMemo(
    () =>
      (messages ?? []).map((msg) => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      })),
    [messages],
  );

  const handleSend = () => {
    const trimmed = message.trim();
    if (!trimmed) return;
    sendMessage(trimmed);
    setMessage("");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Pressable style={styles.closeBtn} onPress={closeChat}>
          <MaterialCommunityIcons name="close" size={18} color="#e5e7eb" />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {normalizedMessages.length === 0 ? (
          <Text style={styles.empty}>{emptyLabel}</Text>
        ) : null}

        {normalizedMessages.map((msg) => {
          const bubbleColor = msg.sender?.color?.value || "#374151";
          const textColor = msg.sender?.color?.textColor || "#fff";

          return (
            <View key={msg.id} style={styles.messageItem}>
              <View style={styles.senderRow}>
                <Image
                  source={getAvatarSource(msg.sender?.avatar, null)}
                  style={styles.avatar}
                  contentFit="cover"
                />
                <Text style={styles.senderName} numberOfLines={1}>
                  {msg.sender?.username || "Unknown"}
                </Text>
              </View>

              <View style={[styles.bubble, { backgroundColor: bubbleColor }]}>
                <Text style={[styles.messageText, { color: textColor }]}>
                  {msg.content}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.inputRow}>
        <TextInput
          value={message}
          onChangeText={setMessage}
          onFocus={onInputFocus}
          onBlur={onInputBlur}
          placeholder={placeholder}
          placeholderTextColor="#9ca3af"
          style={styles.input}
          maxLength={200}
          multiline
        />
        <Pressable
          style={[styles.sendBtn, !message.trim() && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!message.trim()}
        >
          <MaterialCommunityIcons name="send" size={16} color="#06241a" />
          <Text style={styles.sendText}>{sendLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "rgba(6, 36, 26, 0.98)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#7fcfa8",
    overflow: "hidden",
    flexShrink: 1,
    minHeight: 280,
    maxHeight: 520,
  },
  header: {
    height: 42,
    borderBottomWidth: 1,
    borderBottomColor: "#1f3f33",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
  },
  title: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#133d2d",
  },
  messages: {
    flexGrow: 0,
    flexShrink: 1,
    minHeight: 120,
    maxHeight: 390,
  },
  messagesContent: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 8,
  },
  empty: {
    color: "#9fb3aa",
    textAlign: "center",
    marginTop: 20,
    fontSize: 12,
  },
  messageItem: {
    gap: 4,
  },
  senderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  avatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "#3b6f59",
  },
  senderName: {
    color: "#d1fae5",
    fontSize: 11,
    fontWeight: "700",
    maxWidth: 220,
  },
  bubble: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 6,
    alignSelf: "flex-start",
    maxWidth: "100%",
  },
  messageText: {
    fontSize: 12,
    fontWeight: "600",
  },
  inputRow: {
    borderTopWidth: 1,
    borderTopColor: "#1f3f33",
    padding: 8,
    gap: 8,
  },
  input: {
    minHeight: 36,
    maxHeight: 90,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#2f5e49",
    backgroundColor: "#0e2f23",
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: "#fff",
    fontSize: 13,
  },
  sendBtn: {
    alignSelf: "flex-end",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 10,
    backgroundColor: "#03d163",
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  sendBtnDisabled: {
    opacity: 0.45,
  },
  sendText: {
    color: "#06241a",
    fontSize: 12,
    fontWeight: "800",
  },
});

export default GameChat;
