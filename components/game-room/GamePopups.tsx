import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated, Easing } from "react-native";
import { haptics } from "@/utils/haptics";

// ─── Your-Turn popup ────────────────────────────────────────────────────────

type TurnPhase = "play" | "bid" | "trump";

interface TurnPopupProps {
  phase: TurnPhase;
}

const TURN_LABELS: Record<TurnPhase, string> = {
  play: "Your turn — Play!",
  bid: "Your turn — Bid!",
  trump: "Your turn — Choose Trump!",
};

export const TurnPopup: React.FC<TurnPopupProps> = ({ phase }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    haptics.turn();
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
    return () => {
      opacity.setValue(0);
      translateY.setValue(-20);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  return (
    <Animated.View
      style={[styles.turnPopup, { opacity, transform: [{ translateY }] }]}
      pointerEvents="none"
    >
      <Text style={styles.turnText}>{TURN_LABELS[phase]}</Text>
    </Animated.View>
  );
};

// ─── Joker popup ────────────────────────────────────────────────────────────

const SUIT_SYMBOLS: Record<string, string> = {
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
  spades: "♠",
};

const SUIT_COLORS: Record<string, string> = {
  hearts: "#e84040",
  diamonds: "#e84040",
  clubs: "#fff",
  spades: "#fff",
};

interface JokerPopupProps {
  username: string;
  requestedSuit: string; // raw suit from card, already normalised (trump/no trump/suit)
  type: "need" | "takes";
  isPortrait?: boolean;
}

export const JokerPopup: React.FC<JokerPopupProps> = ({
  username,
  requestedSuit,
  type,
  isPortrait = false,
}) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    opacity.setValue(0);
    translateY.setValue(20);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username, requestedSuit, type]);

  const suitSymbol = SUIT_SYMBOLS[requestedSuit];
  const suitColor = SUIT_COLORS[requestedSuit] ?? "#fff";

  const suitLabel =
    requestedSuit === "trump"
      ? "Trump"
      : requestedSuit === "no trump"
        ? "No Trump"
        : requestedSuit.charAt(0).toUpperCase() + requestedSuit.slice(1);

  const verb = type === "takes" ? "takes" : "requested";

  return (
    <Animated.View
      style={[
        styles.jokerPopup,
        isPortrait && styles.portraitJokerPopup,
        { opacity, transform: [{ translateY }] },
      ]}
      pointerEvents="none"
    >
      <Text style={styles.jokerUsername} numberOfLines={1}>
        {username.length > 8 ? username.slice(0, 8) + "…" : username}
      </Text>
      <Text style={styles.jokerBody}> {verb} highest </Text>
      {suitSymbol ? (
        <Text style={[styles.jokerSuit, { color: suitColor }]}>
          {suitSymbol} {suitLabel}
        </Text>
      ) : (
        <Text style={styles.jokerSuit}>{suitLabel}</Text>
      )}
    </Animated.View>
  );
};

// ─── Styles ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  turnPopup: {
    position: "absolute",
    top: 14,
    alignSelf: "center",
    backgroundColor: "rgba(6, 36, 26, 0.95)",
    borderColor: "#98fbcb",
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
    zIndex: 50,
  },
  turnText: {
    color: "#98fbcb",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  jokerPopup: {
    position: "absolute",
    bottom: 130,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(6, 36, 26, 0.97)",
    borderColor: "#7fcfa8",
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    zIndex: 50,
    gap: 2,
  },
  portraitJokerPopup: {
    bottom: 232,
  },
  jokerUsername: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 13,
  },
  jokerBody: {
    color: "#cbd5d0",
    fontSize: 13,
  },
  jokerSuit: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 13,
  },
});
