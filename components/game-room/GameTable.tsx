import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Text, Animated, Easing } from "react-native";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { RoomUser } from "@/store/roomStore";
import { GameInfo, PlayedCard, PlayingCard } from "@/utils/gameTypes";
import { getCardBackImage, getCardImage } from "@/utils/cardImages";
import LastPlayedCards from "./LastPlayedCards";

type SuitIconName =
  | "cards-spade"
  | "cards-heart"
  | "cards-diamond"
  | "cards-club";

const SUIT_ICONS: Record<string, { name: SuitIconName; color: string }> = {
  spades: { name: "cards-spade", color: "#16181d" },
  diamonds: { name: "cards-diamond", color: "#d11f2d" },
  hearts: { name: "cards-heart", color: "#d11f2d" },
  clubs: { name: "cards-club", color: "#16181d" },
};

// Rotation + slight offset per rotated seat so played cards overlap in the
// centre like a real trick (mirrors the browser pinwheel layout).
const playedTransform: Record<number, { x: number; y: number; rot: string }> = {
  0: { x: 0, y: 14, rot: "-5deg" }, // bottom (current user)
  1: { x: -30, y: 0, rot: "92deg" }, // left
  2: { x: 0, y: -22, rot: "5deg" }, // top
  3: { x: 30, y: 0, rot: "-92deg" }, // right
};

interface GameTableProps {
  gameInfo: GameInfo | null;
  rotatedPlayers: RoomUser[];
  currentUserId?: string | null;
  isPortrait?: boolean;
  dealingCards: Record<string, number>;
  visibleCards?: Record<string, PlayingCard[]>;
  frozenPlayedCards?: PlayedCard[] | null;
  winnerSeatIndex?: number | null;
  // True once the parent's own freeze/slide/clear cycle has already fully
  // animated and cleared this exact trick — prevents the holdClearedTrick
  // fallback below from redisplaying it un-slid until the next card is played.
  suppressLastTrick?: boolean;
}

const CARD_W = 52;
const CARD_H = 78;

// Dealt-stack offset from table center, per rotated seat index. Pushed out
// toward each player's seat so the dealing cards sit close to them.
const dealtOffset: Record<number, { x: number; y: number }> = {
  0: { x: 0, y: 104 },
  1: { x: -128, y: 0 },
  2: { x: 0, y: -104 },
  3: { x: 128, y: 0 },
};

// A single dealt card that slides in from the table center toward its stack,
// mirroring the browser's framer-motion dealing animation.
const DealtCard: React.FC<{
  index: number;
  startX: number;
  startY: number;
}> = ({ index, startX, startY }) => {
  const anim = React.useRef(
    new Animated.ValueXY({ x: startX, y: startY }),
  ).current;

  React.useEffect(() => {
    Animated.timing(anim, {
      toValue: { x: 0, y: 0 },
      duration: 140,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [anim]);

  return (
    <Animated.View
      style={[
        styles.dealCard,
        {
          left: index * 3,
          top: index * 1.5,
          transform: anim.getTranslateTransform(),
        },
      ]}
    >
      <Image
        source={getCardBackImage()}
        style={styles.dealCardImg}
        contentFit="contain"
        transition={120}
      />
    </Animated.View>
  );
};

// A played card that can slide toward a winner seat when winnerSeatIndex is set.
// Uses expo-image with transition={0} so a played card snaps onto the table
// instantly instead of fading in.
const SlidingPlayedCard: React.FC<{
  pc: PlayedCard;
  seat: number;
  idx: number;
  winnerSeatIndex: number | null;
  isPortrait: boolean;
}> = ({ pc, seat, idx, winnerSeatIndex, isPortrait }) => {
  const portraitTransform: Record<
    number,
    { x: number; y: number; rot: string }
  > = {
    0: { x: 0, y: 12, rot: "-5deg" },
    1: { x: -18, y: 0, rot: "92deg" },
    2: { x: 0, y: -12, rot: "5deg" },
    3: { x: 18, y: 0, rot: "-92deg" },
  };
  const t =
    (isPortrait ? portraitTransform[seat] : playedTransform[seat]) ??
    { x: 0, y: 0, rot: "0deg" };
  const slideAnim = useRef(new Animated.ValueXY({ x: t.x, y: t.y })).current;
  const slideRot = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (winnerSeatIndex !== null) {
      const targetOffsets = isPortrait
        ? {
            0: { x: 0, y: 72 },
            1: { x: -72, y: 0 },
            2: { x: 0, y: -72 },
            3: { x: 72, y: 0 },
          }
        : dealtOffset;
      const target = targetOffsets[winnerSeatIndex] ?? { x: 0, y: 0 };
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: { x: target.x, y: target.y },
          duration: 800,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(slideRot, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      slideAnim.setValue({ x: t.x, y: t.y });
      slideRot.setValue(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [winnerSeatIndex, isPortrait]);

  const rotateInterp = slideRot.interpolate({
    inputRange: [0, 1],
    outputRange: [t.rot, "0deg"],
  });

  return (
    <Animated.View
      style={[
        styles.playedCard,
        {
          // Pass-joker cards go to the very bottom (z-index 0) so they appear
          // beneath all other played cards.
          zIndex: pc.card.joker && pc.card.type === "pass" ? 0 : idx + 1,
          transform: [
            ...slideAnim.getTranslateTransform(),
            { rotate: rotateInterp },
          ],
        },
      ]}
    >
      <Image
        source={getCardImage(pc.card)}
        style={styles.playedCardImg}
        contentFit="contain"
        transition={0}
      />
    </Animated.View>
  );
};

const GameTable: React.FC<GameTableProps> = ({
  gameInfo,
  rotatedPlayers,
  currentUserId,
  isPortrait = false,
  dealingCards,
  visibleCards = {},
  frozenPlayedCards,
  winnerSeatIndex = null,
  suppressLastTrick = false,
}) => {
  const getSeatIndex = (playerId: string, playerIndex?: number) => {
    const gamePlayers = gameInfo?.players;

    if (
      Array.isArray(gamePlayers) &&
      gamePlayers.length > 0 &&
      currentUserId &&
      gamePlayers.includes(currentUserId)
    ) {
      const meIndex = gamePlayers.indexOf(currentUserId);
      const rawIndex =
        gamePlayers.indexOf(playerId) >= 0
          ? gamePlayers.indexOf(playerId)
          : typeof playerIndex === "number" && playerIndex >= 0
            ? playerIndex
            : -1;

      if (rawIndex >= 0) {
        return (rawIndex - meIndex + gamePlayers.length) % gamePlayers.length;
      }
    }

    return rotatedPlayers.findIndex((p) => p.id === playerId);
  };

  // Keep the completed trick visible during the short server transition where
  // playedCards is cleared before the freeze state update reaches the table.
  const playedCards = gameInfo?.playedCards ?? [];
  const lastPlayedCards = gameInfo?.lastPlayedCards ?? [];
  const holdClearedTrick =
    !suppressLastTrick &&
    frozenPlayedCards === null &&
    playedCards.length === 0 &&
    lastPlayedCards.length === rotatedPlayers.length &&
    rotatedPlayers.length > 0;
  const displayedCards =
    frozenPlayedCards ?? (holdClearedTrick ? lastPlayedCards : playedCards);
  const trumpCard = gameInfo?.trumpCard;
  const isNines = gameInfo?.currentHand === 9;
  const trumpSuit = trumpCard?.suit;
  const portraitDealtOffset: Record<number, { x: number; y: number }> = {
    0: { x: 0, y: 82 },
    1: { x: -78, y: 0 },
    2: { x: 0, y: -82 },
    3: { x: 78, y: 0 },
  };
  const getDealtOffset = (index: number) =>
    (isPortrait ? portraitDealtOffset[index] : dealtOffset[index]) ??
    { x: 0, y: 0 };

  const isDealing =
    gameInfo?.status === "dealing" ||
    gameInfo?.status === "choosingTrump" ||
    Object.values(dealingCards).some((c) => c > 0);

  return (
    <View style={styles.felt} pointerEvents="box-none">
      {/* Deck + trump card near the center */}
      <View style={styles.deckArea}>
        <Image
          source={getCardBackImage()}
          style={styles.deckCard}
          contentFit="contain"
          transition={120}
        />
        {trumpCard && !isNines ? (
          <Image
            source={getCardImage(trumpCard)}
            style={styles.trumpCard}
            contentFit="contain"
            transition={120}
          />
        ) : isNines ? (
          <View style={styles.trumpPlaceholder}>
            {trumpSuit === "pass" ? (
              <MaterialCommunityIcons name="cancel" size={26} color="#6b7280" />
            ) : trumpSuit && SUIT_ICONS[trumpSuit] ? (
              <MaterialCommunityIcons
                name={SUIT_ICONS[trumpSuit].name}
                size={30}
                color={SUIT_ICONS[trumpSuit].color}
              />
            ) : (
              <Text style={styles.trumpHint}>?</Text>
            )}
          </View>
        ) : null}
      </View>

      {/* Dealer-reveal cards (face-up) shown near each seat while the dealer
          is being determined. */}
      {rotatedPlayers.map((player, index) => {
        const cards = visibleCards[player.id] || [];
        if (cards.length === 0) return null;
        const off = getDealtOffset(index);
        return (
          <View
            key={`reveal-${player.id}`}
            style={[
              styles.dealStack,
              {
                transform: [{ translateX: off.x }, { translateY: off.y }],
              },
            ]}
          >
            {cards.map((card, i) => (
              <Image
                key={`${card.id}-${i}`}
                source={getCardImage(card)}
                style={[styles.revealCard, { left: i * 4, top: i * 2 }]}
                contentFit="contain"
                transition={120}
              />
            ))}
          </View>
        );
      })}

      {/* Dealing animation stacks per seat */}
      {isDealing
        ? rotatedPlayers.map((player, index) => {
            const count = dealingCards[player.id] || 0;
            if (count <= 0) return null;
            const off = getDealtOffset(index);
            return (
              <View
                key={`deal-${player.id}`}
                style={[
                  styles.dealStack,
                  {
                    transform: [{ translateX: off.x }, { translateY: off.y }],
                  },
                ]}
              >
                {Array.from({ length: Math.min(count, 9) }).map((_, i) => (
                  <DealtCard
                    key={i}
                    index={i}
                    startX={-off.x}
                    startY={-off.y}
                  />
                ))}
              </View>
            );
          })
        : null}

      {/* Played cards overlapping in the centre as a trick */}
      {displayedCards.map((pc, idx) => {
        const seat = getSeatIndex(pc.playerId, pc.playerIndex);
        return (
          <SlidingPlayedCard
            key={`played-${pc.playerId}-${pc.card.id}`}
            pc={pc}
            seat={seat}
            idx={idx}
            winnerSeatIndex={winnerSeatIndex ?? null}
            isPortrait={isPortrait}
          />
        );
      })}

      {/* Last played cards — rotated card backs at trick center */}
      <LastPlayedCards
        lastPlayedCards={gameInfo?.lastPlayedCards}
        rotatedPlayers={rotatedPlayers}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  felt: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  deckArea: {
    position: "absolute",
    right: 14,
    top: 16,
    width: CARD_W + 22,
    height: CARD_H,
  },
  deckCard: {
    position: "absolute",
    right: 0,
    width: CARD_W,
    height: CARD_H,
    opacity: 0.9,
    borderRadius: 6,
    backgroundColor: "rgba(0, 0, 0, 0.28)",
  },
  trumpCard: {
    position: "absolute",
    left: 0,
    top: 6,
    width: CARD_W,
    height: CARD_H,
    borderRadius: 6,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
  trumpPlaceholder: {
    position: "absolute",
    left: 0,
    top: 6,
    width: CARD_W,
    height: CARD_H,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "#d9d9d9",
    backgroundColor: "#f6f6f6",
    alignItems: "center",
    justifyContent: "center",
  },
  trumpHint: {
    fontSize: 22,
    fontWeight: "800",
    color: "#9ca3af",
  },
  dealStack: {
    position: "absolute",
    width: CARD_W,
    height: CARD_H,
  },
  dealCard: {
    position: "absolute",
    width: 46,
    height: 69,
    borderRadius: 5,
    backgroundColor: "rgba(0, 0, 0, 0.28)",
  },
  dealCardImg: {
    width: "100%",
    height: "100%",
  },
  revealCard: {
    position: "absolute",
    width: 46,
    height: 69,
    borderRadius: 5,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
  playedCard: {
    position: "absolute",
    width: CARD_W,
    height: CARD_H,
    borderRadius: 6,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  playedCardImg: {
    width: "100%",
    height: "100%",
  },
});

export default GameTable;
