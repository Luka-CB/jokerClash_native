import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Socket } from "socket.io-client";
import { HandBid } from "@/utils/gameTypes";
import { haptics } from "@/utils/haptics";

interface BidModalProps {
  socket: Socket | null;
  roomId: string;
  currentHand: number;
  handCount: number;
  currentPlayerId: string;
  dealerId: string;
  handBids: HandBid[] | null;
}

const BidModal: React.FC<BidModalProps> = ({
  socket,
  roomId,
  currentHand,
  handCount,
  currentPlayerId,
  dealerId,
  handBids,
}) => {
  const [choosingBid, setChoosingBid] = useState(false);

  useEffect(() => {
    setChoosingBid(false);
  }, [currentPlayerId]);

  const bids =
    handBids
      ?.map((bid) =>
        bid.bids?.map((b) => (handCount === b.handNumber ? b.bid : null)),
      )
      .flat()
      .filter((s): s is number => s !== null && s !== undefined) || [];

  const bidSum = bids.reduce((acc, bid) => acc + bid, 0);

  const handleBidClick = (bid: number) => {
    if (!socket) return;
    haptics.play();
    setChoosingBid(true);
    socket.emit("updateBids", roomId, {
      playerId: currentPlayerId,
      gameHand: currentHand,
      bid,
    });
  };

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <View style={styles.modal}>
        <Text style={styles.title}>Choose a Bid</Text>
        <View style={styles.bids}>
          {Array.from({ length: currentHand + 1 }).map((_, index) => {
            const isDisabled =
              choosingBid ||
              (currentPlayerId === dealerId && bidSum + index === currentHand);
            return (
              <Pressable
                key={index}
                disabled={isDisabled}
                onPress={() => handleBidClick(index)}
                style={[styles.bidBtn, isDisabled && styles.bidBtnDisabled]}
              >
                <Text style={styles.bidBtnText}>
                  {index === 0 ? "-" : index}
                </Text>
              </Pressable>
            );
          })}
        </View>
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
    paddingHorizontal: 20,
    paddingVertical: 18,
    alignItems: "center",
    maxWidth: 420,
  },
  title: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 14,
  },
  bids: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    maxWidth: 380,
  },
  bidBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#98fbcb",
    alignItems: "center",
    justifyContent: "center",
  },
  bidBtnDisabled: {
    backgroundColor: "#3a4a43",
    opacity: 0.5,
  },
  bidBtnText: {
    color: "#06241a",
    fontSize: 18,
    fontWeight: "800",
  },
});

export default BidModal;
