import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  ScrollView,
} from "react-native";
import { Image } from "expo-image";
import { PlayedCard, RoomUser } from "@/utils/gameTypes";
import { getCardBackImage, getCardImage } from "@/utils/cardImages";

interface LastPlayedCardsProps {
  lastPlayedCards: PlayedCard[] | null | undefined;
  rotatedPlayers: RoomUser[];
}

const CARD_W = 22;
const CARD_H = 34;

const SEAT_POSITIONS = ["bottom", "left", "top", "right"] as const;

// Scaled-down position/rotation per seat to match played card layout.
const SEAT_OFFSETS: Record<number, { x: number; y: number; rot: string }> = {
  0: { x: 6, y: 14, rot: "-3deg" }, // bottom
  1: { x: -6, y: 2, rot: "80deg" }, // left
  2: { x: 6, y: -8, rot: "3deg" }, // top
  3: { x: 16, y: 2, rot: "-80deg" }, // right
};

const LastPlayedCards: React.FC<LastPlayedCardsProps> = ({
  lastPlayedCards,
  rotatedPlayers,
}) => {
  const [showModal, setShowModal] = useState(false);
  const cards = lastPlayedCards || [];

  return (
    <>
      {/* Only show the trigger when there are actual last played cards */}
      {cards.length > 0 && (
        <View style={styles.wrapper}>
          <Pressable style={styles.trigger} onPress={() => setShowModal(true)}>
            {Array.from({ length: 4 }).map((_, i) => {
              const o = SEAT_OFFSETS[i] ?? { x: 6, y: 6, rot: "0deg" };
              return (
                <View
                  key={i}
                  style={{
                    position: "absolute",
                    left: 8 + o.x,
                    top: 8 + o.y,
                    width: CARD_W,
                    height: CARD_H,
                    transform: [{ rotate: o.rot }],
                  }}
                >
                  <Image
                    source={getCardBackImage()}
                    style={{ width: CARD_W, height: CARD_H }}
                    contentFit="contain"
                  />
                </View>
              );
            })}
          </Pressable>
        </View>
      )}

      {/* Modal showing the actual cards */}
      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.overlay}>
          <Pressable style={styles.overlay} onPress={() => setShowModal(false)}>
            <Pressable
              style={styles.modal}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.modalHeader}>
                <Text style={styles.title}>Last Played Cards</Text>
                <Pressable
                  style={styles.closeBtn}
                  onPress={() => setShowModal(false)}
                >
                  <Text style={styles.closeText}>{"\u2715"}</Text>
                </Pressable>
              </View>
              <View style={styles.tableContainer}>
                <View style={styles.miniTable}>
                  {cards.map((pc) => {
                    const seatIndex = rotatedPlayers.findIndex(
                      (p) => p.id === pc.playerId,
                    );
                    // Position cards as a trick in the center of the mini table
                    const trickPos: Record<
                      number,
                      { x: number; y: number; rot: string }
                    > = {
                      0: { x: 0, y: 42, rot: "-5deg" }, // bottom
                      1: { x: -44, y: 0, rot: "92deg" }, // left
                      2: { x: 0, y: -42, rot: "5deg" }, // top
                      3: { x: 44, y: 0, rot: "-92deg" }, // right
                    };
                    const o = trickPos[seatIndex >= 0 ? seatIndex : 0] ?? {
                      x: 0,
                      y: 0,
                      rot: "0deg",
                    };
                    return (
                      <View
                        key={pc.playerId}
                        style={[
                          styles.miniCardWrapper,
                          {
                            left: 102 + o.x,
                            top: 95 + o.y,
                            transform: [{ rotate: o.rot }],
                          },
                        ]}
                      >
                        <Image
                          source={getCardImage(pc.card)}
                          style={[
                            styles.miniModalCard,
                            pc.card.joker && styles.jokerCard,
                          ]}
                          contentFit="contain"
                        />
                      </View>
                    );
                  })}
                  {cards.length === 0 && (
                    <Text style={styles.emptyText}>No cards yet</Text>
                  )}
                </View>
              </View>
            </Pressable>
          </Pressable>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  trigger: {
    width: CARD_W + 36,
    height: CARD_H + 36,
  },
  wrapper: {
    position: "absolute",
    top: 12,
    left: 12,
    zIndex: 25,
  },
  backWrapper: {
    position: "absolute",
    width: CARD_W,
    height: CARD_H,
  },
  backCard: {
    width: CARD_W,
    height: CARD_H,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  modal: {
    backgroundColor: "#0d3a26",
    borderColor: "#7fcfa8",
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    maxWidth: "95%",
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#e41639",
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "800",
  },
  cardsRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  tableContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  miniTable: {
    width: 200,
    height: 200,
    position: "relative",
  },
  miniCardWrapper: {
    position: "absolute",
    alignItems: "center",
    gap: 2,
    width: 60,
  },
  seatDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#0a5132",
    borderWidth: 1.5,
    borderColor: "#98fbcb",
    alignItems: "center",
    justifyContent: "center",
  },
  seatDotText: {
    color: "#98fbcb",
    fontSize: 9,
    fontWeight: "800",
  },
  miniModalCard: {
    width: 46,
    height: 70,
    borderRadius: 4,
  },
  miniCardLabel: {
    color: "#cbd5d0",
    fontSize: 8,
    fontWeight: "600",
    textAlign: "center",
  },
  cardWrapper: {
    alignItems: "center",
    gap: 6,
  },
  tableContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  miniTable: {
    width: 260,
    height: 270,
    position: "relative",
  },
  miniCardWrapper: {
    position: "absolute",
    width: 56,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
  },
  miniModalCard: {
    width: 52,
    height: 76,
    borderRadius: 4,
  },
  labelsRow: {
    flexDirection: "row",
    gap: 16,
    justifyContent: "center",
    paddingTop: 8,
  },
  labelItem: {
    alignItems: "center",
    gap: 1,
  },
  seatLabel: {
    color: "#98fbcb",
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  cardDesc: {
    color: "#cbd5d0",
    fontSize: 9,
    fontWeight: "600",
  },
  seatLabel: {
    color: "#98fbcb",
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  modalCard: {
    width: 50,
    height: 75,
    borderRadius: 6,
  },
  jokerCard: {
    borderWidth: 1.5,
    borderColor: "#e41639",
  },
  cardLabel: {
    color: "#cbd5d0",
    fontSize: 9,
    fontWeight: "600",
    textAlign: "center",
  },
  emptyText: {
    color: "#6b7f76",
    fontSize: 13,
    fontStyle: "italic",
  },
});

export default LastPlayedCards;
