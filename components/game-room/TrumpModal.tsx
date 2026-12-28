import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Socket } from "socket.io-client";
import { haptics } from "@/utils/haptics";

interface TrumpModalProps {
  socket: Socket | null;
  roomId: string;
}

const SUITS: { suit: string; symbol: string; color: string }[] = [
  { suit: "spades", symbol: "\u2660", color: "#111" },
  { suit: "diamonds", symbol: "\u2666", color: "#d11" },
  { suit: "clubs", symbol: "\u2663", color: "#111" },
  { suit: "hearts", symbol: "\u2665", color: "#d11" },
];

const TrumpModal: React.FC<TrumpModalProps> = ({ socket, roomId }) => {
  const handleChooseTrump = (suit: string) => {
    if (!socket || !roomId) return;
    haptics.play();
    socket.emit("chooseTrumpCard", roomId, {
      id: "none",
      suit,
      rank: "none",
      strength: "none",
    });
  };

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <View style={styles.modal}>
        <Text style={styles.title}>Choose a Trump</Text>
        <View style={styles.suits}>
          {SUITS.map((s) => (
            <Pressable
              key={s.suit}
              style={styles.suitBtn}
              onPress={() => handleChooseTrump(s.suit)}
            >
              <Text style={[styles.suitSymbol, { color: s.color }]}>
                {s.symbol}
              </Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          style={styles.passBtn}
          onPress={() => handleChooseTrump("pass")}
        >
          <Text style={styles.passText}>No Trump</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
  },
  modal: {
    backgroundColor: "rgba(6, 36, 26, 0.97)",
    borderColor: "#7fcfa8",
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 22,
    paddingVertical: 18,
    alignItems: "center",
  },
  title: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 14,
  },
  suits: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 14,
  },
  suitBtn: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  suitSymbol: {
    fontSize: 28,
    fontWeight: "800",
  },
  passBtn: {
    paddingHorizontal: 26,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#558b71",
  },
  passText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 14,
  },
});

export default TrumpModal;
