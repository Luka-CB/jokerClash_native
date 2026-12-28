import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, Pressable, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Socket } from "socket.io-client";
import { GameInfo, PlayingCard } from "@/utils/gameTypes";
import { getCardImage } from "@/utils/cardImages";
import { soundManager } from "@/utils/sounds";
import { haptics } from "@/utils/haptics";

// Module-level callbacks so gesture worklets can invoke them via runOnJS.
const hapticGrab = () => haptics.grab();
const hapticReject = () => haptics.reject();

interface HandProps {
  hand: PlayingCard[];
  gameInfo: GameInfo;
  userId: string;
  socket: Socket | null;
  legalCardIds: string[];
  isTrickAnimating: boolean;
  onLocalPlay: (cardId: string) => void;
}

const CARD_W = 58;
const CARD_H = 87;
const EXPANDED_CARD_W = 66;
const EXPANDED_CARD_H = 99;
// How far upward (px) the user must drag before the card "plays" on release.
const THROW_THRESHOLD = 60;
// Upward velocity (px/s) that alone triggers a play even if threshold not met.
const THROW_VELOCITY = 600;

const SUITS: { suit: string; symbol: string; color: string }[] = [
  { suit: "spades", symbol: "\u2660", color: "#111" },
  { suit: "diamonds", symbol: "\u2666", color: "#d11" },
  { suit: "hearts", symbol: "\u2665", color: "#d11" },
  { suit: "clubs", symbol: "\u2663", color: "#111" },
];

const sortHand = (hand: PlayingCard[]): PlayingCard[] => {
  const suitOrder = ["hearts", "diamonds", "clubs", "spades"];
  const rankWeight = (rank: string) => {
    if (rank === "A") return 100;
    if (rank === "K") return 99;
    if (rank === "Q") return 98;
    if (rank === "J") return 97;
    return parseInt(rank, 10) || 0;
  };
  return [...hand].sort((a, b) => {
    if (a.suit === b.suit) return rankWeight(a.rank) - rankWeight(b.rank);
    return suitOrder.indexOf(a.suit) - suitOrder.indexOf(b.suit);
  });
};

// A single draggable card. Handles its own pan gesture + animation.
const DraggableCard: React.FC<{
  card: PlayingCard;
  isPlayable: boolean;
  faded: boolean;
  expanded: boolean;
  selected: boolean;
  cardWidth: number;
  cardHeight: number;
  onPlay: (card: PlayingCard) => void;
  onToggleSelected: (cardId: string) => void;
}> = ({
  card,
  isPlayable,
  faded,
  expanded,
  selected,
  cardWidth,
  cardHeight,
  onPlay,
  onToggleSelected,
}) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const cardImage = useMemo(() => getCardImage(card), [card]);

  const play = (c: PlayingCard) => onPlay(c);

  useEffect(() => {
    translateY.value = withSpring(selected ? -14 : 0);
  }, [selected, translateY]);

  const tapGesture = Gesture.Tap()
    .maxDistance(10)
    .onEnd((_event, success) => {
      if (success) runOnJS(onToggleSelected)(card.id);
    });

  const panGesture = Gesture.Pan()
    .minDistance(10)
    .onStart(() => {
      runOnJS(hapticGrab)();
    })
    .onUpdate((e) => {
      translateX.value = e.translationX;
      translateY.value = e.translationY;
      // Lift card slightly while dragging
      scale.value = 1.08;
    })
    .onEnd((e) => {
      const draggedUp = e.translationY < -THROW_THRESHOLD;
      const flewUp = e.velocityY < -THROW_VELOCITY;

      if (isPlayable && (draggedUp || flewUp)) {
        // Play immediately — no fly-away animation (the card is removed from
        // the hand by the state update and appears on the table via playedCards).
        runOnJS(play)(card);
      } else {
        if (draggedUp || flewUp) {
          runOnJS(hapticReject)();
        }
        // Snap back
        translateX.value = withSpring(0);
        translateY.value = withSpring(selected ? -14 : 0);
        scale.value = withSpring(1);
      }
    });
  const gesture = Gesture.Race(tapGesture, panGesture);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[
          styles.card,
          expanded && styles.expandedCard,
          { width: cardWidth, height: cardHeight },
          isPlayable && styles.playable,
          animStyle,
        ]}
      >
        <Image
          source={cardImage}
          style={[styles.cardImage, { width: cardWidth, height: cardHeight }]}
          contentFit="fill"
          transition={120}
        />
        {faded ? (
          <View style={styles.fadeOverlay} pointerEvents="none" />
        ) : null}
      </Animated.View>
    </GestureDetector>
  );
};

const Hand: React.FC<HandProps> = ({
  hand,
  gameInfo,
  userId,
  socket,
  legalCardIds,
  isTrickAnimating,
  onLocalPlay,
}) => {
  const [jokerCard, setJokerCard] = useState<PlayingCard | null>(null);
  const [hasPlayedReveal, setHasPlayedReveal] = useState(false);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const isPortrait = windowHeight >= windowWidth;

  const sortedCards = useMemo(() => sortHand(hand), [hand]);
  const legalSet = useMemo(() => new Set(legalCardIds), [legalCardIds]);

  useEffect(() => {
    if (selectedCardId && !sortedCards.some((card) => card.id === selectedCardId)) {
      setSelectedCardId(null);
    }
  }, [selectedCardId, sortedCards]);

  const isPlayerTurn =
    !isTrickAnimating &&
    gameInfo.status === "playing" &&
    gameInfo.currentPlayerId === userId;
  const playedCardsEmpty =
    !gameInfo.playedCards || gameInfo.playedCards.length === 0;
  const expanded = sortedCards.length < 7;
  const cardWidth = isPortrait && sortedCards.length > 0
    ? Math.min(
        expanded ? EXPANDED_CARD_W : CARD_W,
        expanded
          ? (windowWidth - 28 - 4 * (sortedCards.length - 1)) / sortedCards.length
          : (windowWidth - 16) / sortedCards.length + 10,
      )
    : expanded
      ? EXPANDED_CARD_W
      : CARD_W;
  const cardHeight = cardWidth * 1.5;

  useEffect(() => {
    if (sortedCards.length > 0 && !hasPlayedReveal) {
      soundManager.play("revealCards");
      setHasPlayedReveal(true);
    }
    if (sortedCards.length === 0 && hasPlayedReveal) {
      setHasPlayedReveal(false);
    }
  }, [sortedCards.length, hasPlayedReveal]);

  const emitPlay = (card: PlayingCard) => {
    if (isTrickAnimating) return;
    if (!socket || !gameInfo.roomId || !gameInfo.currentPlayerId) return;
    if (gameInfo.currentPlayerId !== userId) return;
    socket.emit("playCard", {
      roomId: gameInfo.roomId,
      playerId: gameInfo.currentPlayerId,
      card,
    });
    onLocalPlay(card.id);
  };

  const handlePlay = (card: PlayingCard) => {
    if (!isPlayerTurn) {
      haptics.reject();
      return;
    }
    if (!legalSet.has(card.id)) {
      haptics.reject();
      return;
    }
    if (card.joker) {
      haptics.select();
      setJokerCard(card);
      return;
    }
    soundManager.play("playCard");
    emitPlay(card);
  };

  const handleJokerChoice = (
    type: "need" | "pass" | "takes",
    requestedSuit = "",
  ) => {
    if (!jokerCard) return;
    soundManager.play("playJoker");
    if (type === "pass") soundManager.play("slideUnder");
    emitPlay({ ...jokerCard, type, requestedSuit });
    setJokerCard(null);
  };

  return (
    <View style={styles.wrapper}>
      {jokerCard ? (
        <View style={styles.jokerPrompt}>
          <Pressable
            style={styles.jokerClose}
            onPress={() => setJokerCard(null)}
          >
            <Text style={styles.jokerCloseText}>{"\u2715"}</Text>
          </Pressable>

          {playedCardsEmpty ? (
            <View>
              <Text style={styles.jokerLabel}>Need highest:</Text>
              <View style={styles.suitRow}>
                {SUITS.map((s) => (
                  <Pressable
                    key={`need-${s.suit}`}
                    style={styles.suitBtn}
                    onPress={() => handleJokerChoice("need", s.suit)}
                  >
                    <Text style={[styles.suitSymbol, { color: s.color }]}>
                      {s.symbol}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Text style={styles.jokerLabel}>Takes highest:</Text>
              <View style={styles.suitRow}>
                {SUITS.map((s) => (
                  <Pressable
                    key={`takes-${s.suit}`}
                    style={styles.suitBtn}
                    onPress={() => handleJokerChoice("takes", s.suit)}
                  >
                    <Text style={[styles.suitSymbol, { color: s.color }]}>
                      {s.symbol}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.jokerBtns}>
              <Pressable
                style={[styles.jokerActionBtn, styles.needBtn]}
                onPress={() => handleJokerChoice("need")}
              >
                <Text style={styles.jokerActionText}>Need</Text>
              </Pressable>
              <Pressable
                style={[styles.jokerActionBtn, styles.passBtn]}
                onPress={() => handleJokerChoice("pass")}
              >
                <Text style={styles.jokerActionText}>Pass</Text>
              </Pressable>
            </View>
          )}
        </View>
      ) : null}

      <View
        style={[
          styles.handRow,
          sortedCards.length < 7 && styles.expandedHandRow,
          isPortrait && styles.portraitHandRow,
        ]}
      >
        {sortedCards.map((card) => {
          const isPlayable = isPlayerTurn && legalSet.has(card.id);
          const faded = isPlayerTurn && !isPlayable;
          return (
            <DraggableCard
              key={card.id}
              card={card}
              isPlayable={isPlayable}
              faded={faded}
              expanded={expanded}
              selected={card.id === selectedCardId}
              cardWidth={cardWidth}
              cardHeight={cardHeight}
              onPlay={handlePlay}
              onToggleSelected={(cardId) => {
                haptics.select();
                setSelectedCardId((previous) =>
                  previous === cardId ? null : cardId,
                );
              }}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    justifyContent: "flex-end",
    paddingTop: 16,
    paddingBottom: 8,
    minHeight: 132,
    overflow: "visible",
  },
  handRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 8,
    gap: 2,
    overflow: "visible",
  },
  expandedHandRow: {
    gap: 4,
  },
  portraitHandRow: {
    paddingHorizontal: 4,
  },
  card: {
    width: CARD_W,
    height: CARD_H,
    marginHorizontal: -6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.4)",
    backgroundColor: "#f4f1e6",
    overflow: "hidden",
  },
  expandedCard: {
    marginHorizontal: 0,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.4)",
    overflow: "hidden",
  },
  cardImage: {
    width: CARD_W,
    height: CARD_H,
  },
  expandedCardImage: {
    width: EXPANDED_CARD_W,
    height: EXPANDED_CARD_H,
  },
  playable: {
    marginTop: -8,
    shadowColor: "#98fbcb",
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    borderColor: "#98fbcb",
  },
  fadeOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(10, 18, 14, 0.62)",
  },
  jokerPrompt: {
    position: "absolute",
    bottom: CARD_H + 12,
    alignSelf: "center",
    backgroundColor: "rgba(8, 40, 28, 0.97)",
    borderColor: "#7fcfa8",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    zIndex: 50,
    minWidth: 220,
  },
  jokerClose: {
    position: "absolute",
    top: 4,
    right: 6,
    zIndex: 2,
  },
  jokerCloseText: {
    color: "#fff",
    fontSize: 16,
  },
  jokerLabel: {
    color: "#cbeede",
    fontSize: 12,
    marginBottom: 4,
    marginTop: 4,
  },
  suitRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 4,
  },
  suitBtn: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  suitSymbol: {
    fontSize: 20,
    fontWeight: "800",
  },
  jokerBtns: {
    flexDirection: "row",
    gap: 10,
  },
  jokerActionBtn: {
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 8,
  },
  needBtn: {
    backgroundColor: "#03d163",
  },
  passBtn: {
    backgroundColor: "#e41639",
  },
  jokerActionText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 14,
  },
});

export default React.memo(Hand, (prev, next) => {
  // Only re-render when the cards themselves, legal moves, or turn state change.
  if (prev.hand.length !== next.hand.length) return false;
  if (prev.hand.some((c, i) => c.id !== next.hand[i]?.id)) return false;
  if (prev.legalCardIds.length !== next.legalCardIds.length) return false;
  if (prev.legalCardIds.some((id, i) => id !== next.legalCardIds[i]))
    return false;
  if (prev.userId !== next.userId) return false;
  if (prev.isTrickAnimating !== next.isTrickAnimating) return false;
  // Compare only the gameInfo fields that affect the hand
  const pg = prev.gameInfo;
  const ng = next.gameInfo;
  if ((pg.status ?? "") !== (ng.status ?? "")) return false;
  if ((pg.currentPlayerId ?? "") !== (ng.currentPlayerId ?? "")) return false;
  if ((pg.roomId ?? "") !== (ng.roomId ?? "")) return false;
  const ppc = pg.playedCards?.length ?? 0;
  const npc = ng.playedCards?.length ?? 0;
  if (ppc !== npc) return false;
  return true;
});
