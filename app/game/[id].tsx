import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AppState,
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Share,
  Alert,
  useWindowDimensions,
} from "react-native";
import { useLocalSearchParams, useRouter, Redirect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ScreenOrientation from "expo-screen-orientation";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuthStore } from "@/store/authStore";
import { Room, RoomUser } from "@/store/roomStore";
import { connectSocket, getSocket } from "@/utils/socket";
import {
  GameInfo,
  PlayedCard,
  PlayingCard,
  TimerData,
  EmojiPopupData,
  ChatMessage,
  ChatRoom,
} from "@/utils/gameTypes";
import { soundManager } from "@/utils/sounds";
import { haptics } from "@/utils/haptics";
import GameTable from "@/components/game-room/GameTable";
import PlayerBox from "@/components/game-room/PlayerBox";
import Hand from "@/components/game-room/Hand";
import BidModal from "@/components/game-room/BidModal";
import TrumpModal from "@/components/game-room/TrumpModal";
import ScoreBoardModal from "@/components/game-room/ScoreBoardModal";
import FinishedMode from "@/components/game-room/FinishedMode";
import GameChat from "@/components/game-room/GameChat";
import { TurnPopup, JokerPopup } from "@/components/game-room/GamePopups";
import api from "@/utils/axios";
import { useLanguage } from "@/context/LanguageContext";
import { clearActiveDeckImages, setActiveDeckImages } from "@/utils/cardImages";

const SEAT_POSITIONS = ["bottom", "left", "top", "right"] as const;
const EMOJIS = [
  "\u{1F600}",
  "\u{1F602}",
  "\u{1F60E}",
  "\u{1F60D}",
  "\u{1F618}",
  "\u{1F62D}",
  "\u{1F621}",
  "\u{1F622}",
  "\u{1F44F}",
  "\u{1F525}",
  "\u{1F44D}",
  "\u{1F44E}",
  "\u{1F64C}",
  "\u{1F914}",
  "\u{1F923}",
  "\u{1F389}",
  "\u{2764}\u{FE0F}",
];

const normalizeScore = (value: number, precision = 2) => {
  const factor = 10 ** precision;
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
};

export default function GameRoomPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const { t } = useLanguage();
  const router = useRouter();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const isPortrait = windowHeight >= windowWidth;
  const [chatInputFocused, setChatInputFocused] = useState(false);
  // Bumped once the room's card deck is applied so the table and hand re-read
  // the (module-level) deck sources instead of keeping the bundled defaults.
  const [deckVersion, setDeckVersion] = useState(0);

  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [gameInfo, setGameInfo] = useState<GameInfo | null>(null);
  const [revealInProgress, setRevealInProgress] = useState(false);
  const [hand, setHand] = useState<PlayingCard[]>([]);
  const [dealingCards, setDealingCards] = useState<Record<string, number>>({});
  const [visibleCards, setVisibleCards] = useState<
    Record<string, PlayingCard[]>
  >({});
  const [legalCardIds, setLegalCardIds] = useState<string[]>([]);
  const [timerData, setTimerData] = useState<TimerData | null>(null);
  const [timerProgress, setTimerProgress] = useState(0);

  const [isGeneratingInvite, setIsGeneratingInvite] = useState(false);
  const [showPreLeave, setShowPreLeave] = useState(false);
  const [showScoreboard, setShowScoreboard] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [muted, setMuted] = useState(false);
  const [emojiPopup, setEmojiPopup] = useState<EmojiPopupData | null>(null);
  const [chat, setChat] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messagePopups, setMessagePopups] = useState<
    Record<string, { message: string; timestamp: Date } | null>
  >({});
  // Cards frozen on the table for the "slide to winner" animation after all 4
  // have been played. null means show live gameInfo.playedCards instead.
  const [frozenPlayedCards, setFrozenPlayedCards] = useState<
    PlayedCard[] | null
  >(null);
  // Rotated seat index (0–3) of the round winner, used to aim the slide.
  const [winnerSeatIndex, setWinnerSeatIndex] = useState<number | null>(null);

  const gameInfoRef = useRef<GameInfo | null>(null);
  const roomRef = useRef<Room | null>(null);
  const rotatedPlayersRef = useRef<RoomUser[]>([]);
  const dealingLockRef = useRef(false);
  const revealInProgressRef = useRef(false);
  const pendingMyHandRef = useRef<PlayingCard[] | null>(null);
  const stateChangeRef = useRef<string | null>(null);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prevPlayedCountRef = useRef(0);
  const pendingDealRef = useRef<{
    hand: PlayingCard[];
    playerId: string;
    round: number;
  } | null>(null);
  const dealAnimationInFlightRef = useRef(false);
  const activeDealRoundRef = useRef<number | null>(null);
  const queuedDealRef = useRef<{
    hand: PlayingCard[];
    playerId: string;
    round: number;
  } | null>(null);
  const roundClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frozenRef = useRef(false);
  const roundWinnerRef = useRef<string | null>(null);
  const ninesRefillingRef = useRef(false);
  // Signature of the last trick our own freeze/slide/clear cycle fully
  // finished handling — used to stop GameTable's "hold cleared trick" fallback
  // from redisplaying the same already-animated trick afterward.
  const handledTrickSignatureRef = useRef<string | null>(null);
  const showChatRef = useRef(false);
  const appStateRef = useRef(AppState.currentState);

  const getTrickSignature = (cards?: PlayedCard[] | null) =>
    cards && cards.length > 0
      ? cards.map((c) => `${c.playerId}:${c.card.id}`).join(",")
      : null;

  const userId = user?._id;

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      const wasActive = appStateRef.current === "active";
      appStateRef.current = nextState;
      if (wasActive && nextState !== "active" && userId) {
        getSocket()?.emit("updateUserStatus", id, userId, "busy");
      }
    });

    return () => subscription.remove();
  }, [id, userId]);

  // Rotate players so the current user is always at the bottom seat.
  const rotatedPlayers = useMemo(() => {
    if (!room) return [];

    const activeUsers = room.users.filter((p) => p.status !== "left");
    if (activeUsers.length === 0) return [];

    // Prefer server game order so seat identity stays stable when a bot
    // replaces a left player mid-game.
    let ordered = activeUsers;
    if (Array.isArray(gameInfo?.players) && gameInfo.players.length > 0) {
      const byId = new Map(activeUsers.map((p) => [p.id, p]));
      const fromGameOrder = gameInfo.players
        .map((id) => byId.get(id))
        .filter((p): p is RoomUser => Boolean(p));
      const rest = activeUsers.filter(
        (p) =>
          !fromGameOrder.some((orderedPlayer) => orderedPlayer.id === p.id),
      );
      ordered = [...fromGameOrder, ...rest];
    }

    if (!user?._id) return ordered;

    const idx = ordered.findIndex((p) => p.id === user._id);
    if (idx === -1) return ordered;

    return [...ordered.slice(idx), ...ordered.slice(0, idx)];
  }, [room, gameInfo?.players, user?._id]);

  useEffect(() => {
    gameInfoRef.current = gameInfo;
  }, [gameInfo]);
  useEffect(() => {
    roomRef.current = room;
  }, [room]);
  useEffect(() => {
    showChatRef.current = showChat;
    if (!showChat) setChatInputFocused(false);
  }, [showChat]);

  // Hand the rotation back to the system once the game screen is left, so a
  // manual orientation chosen during play does not stick to other screens.
  useEffect(() => {
    return () => {
      ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.DEFAULT,
      ).catch(() => {});
    };
  }, []);
  useEffect(() => {
    rotatedPlayersRef.current = rotatedPlayers;
  }, [rotatedPlayers]);

  // --- Apply selected card deck for native in-game rendering ---
  useEffect(() => {
    let cancelled = false;

    const selectedDeckId = room?.selectedDeckId;
    if (!selectedDeckId || selectedDeckId === "default") {
      clearActiveDeckImages();
      setDeckVersion((version) => version + 1);
      return;
    }

    api
      .get(`/card-decks/${selectedDeckId}`)
      .then((response) => {
        if (cancelled) return;
        setActiveDeckImages(selectedDeckId, response.data);
        setDeckVersion((version) => version + 1);
      })
      .catch(() => {
        if (cancelled) return;
        clearActiveDeckImages();
        setDeckVersion((version) => version + 1);
      });

    return () => {
      cancelled = true;
    };
  }, [room?.selectedDeckId]);

  useEffect(() => {
    return () => {
      clearActiveDeckImages();
    };
  }, []);

  // --- Room data + reconnect ---
  useEffect(() => {
    let socket = getSocket();
    let active = true;

    const init = async () => {
      if (!socket) socket = await connectSocket();
      if (!active || !socket) return;

      socket.emit("getRoom", id);
      socket.emit("getGameInfo", id);

      socket.on("getRoom", (roomData: Room) => {
        if (roomData.id === id) {
          setRoom(roomData);
          setLoading(false);
        }
      });

      socket.on("roomDestroyed", (data: { roomId: string }) => {
        if (data.roomId === id) router.replace("/(main)");
      });

      const handleReconnect = () => {
        const s = getSocket();
        s?.emit("getRoom", id);
        s?.emit("getGameInfo", id);
        if (roomRef.current?.hasChat) {
          s?.emit("getChat", id);
        }
      };
      socket.io.on("reconnect", handleReconnect);
    };

    init();

    return () => {
      active = false;
      const s = getSocket();
      if (s) {
        s.off("getRoom");
        s.off("roomDestroyed");
        s.io.off("reconnect");
      }
    };
  }, [id, router]);

  // --- Game info ---
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleGameInfo = (data: GameInfo) => {
      if (!data || data.roomId !== id) return;
      const serialized = JSON.stringify(data);
      if (stateChangeRef.current === serialized) return;
      stateChangeRef.current = serialized;
      setGameInfo(data);
    };

    socket.on("getGameInfo", handleGameInfo);
    socket.emit("getGameInfo", id);

    return () => {
      socket.off("getGameInfo", handleGameInfo);
    };
  }, [id]);

  // --- Create chat if enabled ---
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !room || !room.hasChat) return;
    socket.emit("createChat", id);
  }, [room, id]);

  // --- Chat data ---
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !room?.hasChat) return;

    socket.emit("getChat", id);

    const handleChatUpdate = (data: ChatRoom) => {
      if (!data || data.roomId !== id) return;
      setMessages(data.messages ?? []);
      setChat(data);
    };

    socket.on("getChat", handleChatUpdate);

    return () => {
      socket.off("getChat", handleChatUpdate);
    };
  }, [id, room?.hasChat]);

  // --- Chat message popups near player avatars ---
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !room?.hasChat || !userId) return;

    const handleMessagePopup = (data: {
      playerId: string;
      message: string;
      timestamp: Date;
    }) => {
      if (data.playerId === userId || showChatRef.current) return;

      setMessagePopups((prev) => ({
        ...prev,
        [data.playerId]: {
          message: data.message,
          timestamp: new Date(data.timestamp),
        },
      }));

      setTimeout(() => {
        setMessagePopups((prev) => ({
          ...prev,
          [data.playerId]: null,
        }));
      }, 5000);
    };

    socket.on("chatMessagePopup", handleMessagePopup);
    return () => {
      socket.off("chatMessagePopup", handleMessagePopup);
    };
  }, [id, room?.hasChat, userId]);

  // Ensure open-chat server flag is reset if user leaves while chat is open.
  useEffect(() => {
    return () => {
      const socket = getSocket();
      if (socket && roomRef.current?.hasChat && showChatRef.current && userId) {
        socket.emit("toggleChatOpen", id, userId);
      }
    };
  }, [id, userId]);

  // --- Dealer reveal + roomReady ---
  // Mirrors the browser flow: the server reveals one card per player to
  // determine the dealer. We collect those cards per player id and render them
  // near each seat, then clear once dealing starts.
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !userId) return;

    const handlePrepare = () => {
      setVisibleCards({});
      revealInProgressRef.current = true;
      setRevealInProgress(true);
    };

    const handleStep = (step: {
      targetPlayerId: string;
      card: PlayingCard;
    }) => {
      if (!revealInProgressRef.current) return;
      soundManager.play("dealerReveal");
      setVisibleCards((prev) => ({
        ...prev,
        [step.targetPlayerId]: [
          ...(prev[step.targetPlayerId] || []),
          step.card,
        ],
      }));
    };

    const handleDone = () => {
      revealInProgressRef.current = false;
      setRevealInProgress(false);
    };

    socket.on("dealerRevealPrepare", handlePrepare);
    socket.on("dealerRevealStep", handleStep);
    socket.on("dealerRevealDone", handleDone);

    socket.emit("roomReady", id, userId);

    return () => {
      socket.off("dealerRevealPrepare", handlePrepare);
      socket.off("dealerRevealStep", handleStep);
      socket.off("dealerRevealDone", handleDone);
    };
  }, [id, userId]);

  // --- Emoji popups ---
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleEmoji = (data: EmojiPopupData) => {
      setEmojiPopup(data);
      setTimeout(() => setEmojiPopup(null), 3000);
    };

    socket.on("emojiPopup", handleEmoji);
    return () => {
      socket.off("emojiPopup", handleEmoji);
    };
  }, []);

  // --- Timer events ---
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onTimerStarted = (data: {
      remainingTime?: number;
      timer?: {
        duration?: number;
        startTime?: number;
        playerId?: string;
        type?: string;
      };
    }) => {
      setTimerProgress(0);
      setTimerData({
        duration: data.remainingTime ?? data.timer?.duration ?? 20,
        startedAt: Date.now(),
        sourceStartedAt: data.timer?.startTime ?? Date.now(),
        playerId: data.timer?.playerId ?? "",
        type: data.timer?.type ?? "playing",
      });
    };

    const onTimerExpired = () => {
      setTimerData(null);
      setTimerProgress(0);
    };

    socket.on("timerStarted", onTimerStarted);
    socket.on("timerExpired", onTimerExpired);

    // Track round winner from server's dedicated event (fires AFTER trick is
    // evaluated but BEFORE the cleared gameInfo is emitted, so the ref is
    // populated before our freeze timer reads it).
    const onRoundWinner = (winner: { playerId: string }) => {
      if (winner?.playerId) roundWinnerRef.current = winner.playerId;
    };
    socket.on("roundWinner", onRoundWinner);

    return () => {
      socket.off("timerStarted", onTimerStarted);
      socket.off("timerExpired", onTimerExpired);
      socket.off("roundWinner", onRoundWinner);
    };
  }, []);

  // --- Timer progress animation ---
  useEffect(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (!timerData) {
      setTimerProgress(0);
      return;
    }

    const durationMs = timerData.duration * 1000;
    timerIntervalRef.current = setInterval(() => {
      const elapsed = Math.max(0, Date.now() - timerData.startedAt);
      const progress = Math.min(1, elapsed / durationMs);
      setTimerProgress(progress);
      if (progress >= 1 && timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }, 100);

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    };
  }, [timerData]);

  // --- Clear timer on certain statuses ---
  useEffect(() => {
    const status = gameInfo?.status;
    if (status === "dealing" || status === "waiting" || status === "finished") {
      setTimerData(null);
    }
  }, [gameInfo?.status]);

  // --- Played cards: opponent sound + slide-to-winner animation ---
  useEffect(() => {
    const played = gameInfo?.playedCards ?? [];
    const count = played.length;
    const prev = prevPlayedCountRef.current;
    const numPlayers = rotatedPlayersRef.current.length || 4;

    // A new card just landed (count grew): haptic when it hits the table and
    // sound if it wasn't played by us.
    if (count > prev) {
      const newest = played[played.length - 1];
      if (newest) {
        if (newest.card?.joker) haptics.joker();
        else haptics.cardLanded();
        if (newest.playerId !== userId) {
          soundManager.play(newest.card?.joker ? "playJoker" : "playCard");
        }
      }
    }
    // Edge case: the server may batch the 4→0 transition so we never see count=4
    // for the last player's card. In that case, we already played the sound for
    // cards 1-3, but the 4th card's sound was skipped. Play it now from the
    // lastPlayedCards as a fallback.
    if (count === 0 && prev > 0 && prev < numPlayers) {
      const lastSet = gameInfo?.lastPlayedCards;
      if (lastSet && lastSet.length > prev) {
        // A new card was added and then cleared — the newest in lastSet is the
        // one we missed.
        const missed = lastSet[lastSet.length - 1];
        if (missed) {
          if (missed.card?.joker) haptics.joker();
          else haptics.cardLanded();
          if (missed.playerId !== userId) {
            soundManager.play(missed.card?.joker ? "playJoker" : "playCard");
          }
        }
      }
    }

    // --- Freeze path A: count hit numPlayers normally ---
    if (count === numPlayers && prev < numPlayers && !frozenRef.current) {
      frozenRef.current = true;
      setFrozenPlayedCards([...played]);

      roundClearTimerRef.current = setTimeout(() => {
        // Read winner from the roundWinner event (ref set by socket listener)
        const wid = roundWinnerRef.current ?? gameInfo?.currentPlayerId;
        if (wid) {
          const seatIdx = rotatedPlayersRef.current.findIndex(
            (p) => p.id === wid,
          );
          setWinnerSeatIndex(seatIdx >= 0 ? seatIdx : null);
          soundManager.play("winCards");
          if (wid === userId) haptics.win();
        }
        roundClearTimerRef.current = setTimeout(() => {
          setFrozenPlayedCards([]);
          setWinnerSeatIndex(null);
          roundClearTimerRef.current = setTimeout(() => {
            handledTrickSignatureRef.current = getTrickSignature(
              gameInfoRef.current?.lastPlayedCards,
            );
            setFrozenPlayedCards(null);
            frozenRef.current = false;
            roundClearTimerRef.current = null;
          }, 200);
        }, 800);
      }, 700);
      prevPlayedCountRef.current = count;
      return;
    }

    // --- Freeze path B: React batched 0→4→0, we never saw count=4.
    if (count === 0 && prev > 0 && prev < numPlayers && !frozenRef.current) {
      const last = gameInfo?.lastPlayedCards;
      if (last && last.length === numPlayers) {
        frozenRef.current = true;
        setFrozenPlayedCards([...last]);
        roundClearTimerRef.current = setTimeout(() => {
          const wid = roundWinnerRef.current ?? gameInfo?.currentPlayerId;
          if (wid) {
            const seatIdx = rotatedPlayersRef.current.findIndex(
              (p) => p.id === wid,
            );
            setWinnerSeatIndex(seatIdx >= 0 ? seatIdx : null);
            soundManager.play("winCards");
            if (wid === userId) haptics.win();
          }
          roundClearTimerRef.current = setTimeout(() => {
            setFrozenPlayedCards([]);
            setWinnerSeatIndex(null);
            roundClearTimerRef.current = setTimeout(() => {
              handledTrickSignatureRef.current = getTrickSignature(
                gameInfoRef.current?.lastPlayedCards,
              );
              setFrozenPlayedCards(null);
              frozenRef.current = false;
              roundClearTimerRef.current = null;
            }, 200);
          }, 800);
        }, 700);
      }
      prevPlayedCountRef.current = count;
      return;
    }

    // Server cleared playedCards — ignore while our frozen cards are showing.
    if (count === 0 && prev >= numPlayers && frozenRef.current) {
      prevPlayedCountRef.current = count;
      return;
    }

    prevPlayedCountRef.current = count;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameInfo?.playedCards, gameInfo?.lastPlayedCards, userId]);

  // Cleanup round-clear timer on unmount.
  useEffect(() => {
    return () => {
      if (roundClearTimerRef.current) clearTimeout(roundClearTimerRef.current);
      frozenRef.current = false;
      roundWinnerRef.current = null;
    };
  }, []);

  // --- Clear stale dealt stacks on status change ---
  // For nines, the dealing flow manages stacks explicitly — never auto-clear.
  useEffect(() => {
    if (roomRef.current?.type === "nines") return;
    const status = gameInfo?.status;
    if (status === "dealing") {
      setDealingCards({});
    } else if (status !== "choosingTrump" && status !== "trump") {
      setDealingCards({});
    }
  }, [gameInfo?.status]);

  // --- Clear dealer-reveal cards once a dealer is found / dealing begins ---
  useEffect(() => {
    if (!gameInfo) return;
    if (gameInfo.dealerId || gameInfo.status === "dealing") {
      setVisibleCards({});
    }
  }, [gameInfo?.dealerId, gameInfo?.status]);

  // Clear reveal cards on unmount.
  useEffect(() => {
    return () => {
      setVisibleCards({});
      revealInProgressRef.current = false;
    };
  }, []);

  // --- Dealing animation ---
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const animateDealing = async (
      playerIds: string[],
      targetPerPlayer: number,
      dealerId: string | null,
      baseCount = 0,
    ) => {
      if (!dealerId) return;
      const dealerIndex = playerIds.findIndex((p) => p === dealerId);
      if (dealerIndex === -1) return;

      const dealingOrder = [
        ...playerIds.slice(dealerIndex + 1),
        ...playerIds.slice(0, dealerIndex + 1),
      ];

      setDealingCards(
        playerIds.reduce(
          (acc, pid) => {
            acc[pid] = baseCount;
            return acc;
          },
          {} as Record<string, number>,
        ),
      );

      await new Promise((res) => setTimeout(res, 20));

      for (let round = 1; round <= targetPerPlayer; round++) {
        for (const pid of dealingOrder) {
          soundManager.play("dealCard");
          setDealingCards((prev) => ({
            ...prev,
            [pid]: (prev[pid] || 0) + 1,
          }));
          // Match web animation cadence so mixed native/web rooms stay in sync.
          await new Promise((res) => setTimeout(res, 180));
        }
      }

      const s = getSocket();
      s?.emit("dealingAnimationDone", id);
    };

    const onDealCards = (data: {
      hand: PlayingCard[];
      playerId: string;
      round: number;
    }) => {
      const gi = gameInfoRef.current;
      const fallbackIds = rotatedPlayersRef.current.map((p) => p.id);
      const playerIds =
        gi?.players && gi.players.length > 0 ? gi.players : fallbackIds;
      const dealerId = gi?.dealerId ?? null;
      if (!data?.round || data.round <= 0) return;

      const isMyCard = data.playerId === userId;
      if (isMyCard) pendingMyHandRef.current = data.hand;

      // Lock hand-reveal as soon as any deal event for this round arrives,
      // even if we still have to wait below for dealerId to become known.
      // Without this, the "sync hand from game state" effect (which only
      // checks this ref) could reveal the full dealt hand instantly via the
      // getGameInfo broadcast, well before the buffered deal's table
      // animation actually starts.
      dealingLockRef.current = true;
      // Also clear any hand cards currently displayed from a previous round
      // so the player's bottom hand area is empty until this deal finishes.
      setHand([]);

      if (!dealerId || playerIds.length === 0) {
        pendingDealRef.current ??= data;
        return;
      }

      if (dealAnimationInFlightRef.current) {
        // A faster client may start the next deal before this animation ends.
        // Ignore same-batch player events, but queue a distinct deal phase.
        if (activeDealRoundRef.current !== data.round) {
          queuedDealRef.current = data;
        }
        return;
      }

      dealAnimationInFlightRef.current = true;
      activeDealRoundRef.current = data.round;

      const isNines = roomRef.current?.type === "nines";
      // Nines refill after trump: data.round is the number of cards to deal.
      // First deal is always round:3 (3 cards each). Refill is round:6
      // (6 more cards to reach 9 total, base seeded at 9-6=3).
      // currentHand may be null at game start so we only rely on data.round.
      const isNinesRefill = isNines && data.round !== 3;
      const baseCount = isNinesRefill ? 9 - data.round : 0;

      // For the nines refill, DON'T clear stacks — they already have the
      // baseCount cards from the first deal. Also set the refill guard so the
      // status-clearing effect doesn't wipe them. For all other deals, reset.
      ninesRefillingRef.current = isNinesRefill;
      if (!isNinesRefill) setDealingCards({});

      // For the nines first deal (round: 3), the trump chooser is always the
      // player left of the dealer. Calculate it from the player order so we
      // don't rely on currentPlayerId which may not be set yet.
      let ninesChooserId: string | null = null;
      if (isNines && !isNinesRefill) {
        const di = playerIds.indexOf(dealerId);
        if (di !== -1) {
          ninesChooserId = playerIds[(di + 1) % playerIds.length];
        }
      }

      animateDealing(playerIds, data.round, dealerId, baseCount)
        .then(() => {
          if (pendingMyHandRef.current) {
            setHand(pendingMyHandRef.current);
            pendingMyHandRef.current = null;
          } else if (userId) {
            const latest = gameInfoRef.current?.hands?.find(
              (h) => h.playerId === userId,
            );
            if (latest) setHand(latest.hand);
          }
        })
        .catch(() => {})
        .finally(() => {
          dealingLockRef.current = false;
          dealAnimationInFlightRef.current = false;
          ninesRefillingRef.current = false;
          // Nines first deal: only the trump chooser's stack disappears.
          // Nines refill or normal deal: clear all stacks.
          if (ninesChooserId) {
            setDealingCards((prev) => ({ ...prev, [ninesChooserId]: 0 }));
          } else if (isNines && isNinesRefill) {
            // Refill complete — stacks were just a visual for the deal, clear them.
            setDealingCards({});
          } else if (!isNines) {
            setDealingCards({});
          }
          // isNines first deal: other players' stacks stay at 3 (no else).

          activeDealRoundRef.current = null;
          const queuedDeal = queuedDealRef.current;
          if (queuedDeal) {
            queuedDealRef.current = null;
            onDealCards(queuedDeal);
          }
        });
    };

    socket.on("dealCards", onDealCards);

    if (pendingDealRef.current && gameInfoRef.current?.dealerId) {
      const pendingDeal = pendingDealRef.current;
      pendingDealRef.current = null;
      onDealCards(pendingDeal);
    }

    return () => {
      socket.off("dealCards", onDealCards);
    };
  }, [id, userId, gameInfo?.dealerId]);

  // --- Sync hand from game state ---
  useEffect(() => {
    if (!gameInfo?.hands || !userId) return;
    const playerHand = gameInfo.hands.find((h) => h.playerId === userId);
    if (!playerHand) return;
    const newHand = playerHand.hand;

    if (dealingLockRef.current) {
      pendingMyHandRef.current = newHand;
      return;
    }

    setHand((prev) => {
      if (prev.length !== newHand.length) return newHand;
      const changed = prev.some((c, i) => c.id !== newHand[i]?.id);
      return changed ? newHand : prev;
    });
  }, [gameInfo?.hands, userId]);

  // --- Legal moves listener ---
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !userId) return;

    const handleLegal = (payload: {
      roomId: string;
      playerId: string;
      cardIds: string[];
    }) => {
      if (payload.roomId !== id || payload.playerId !== userId) return;
      setLegalCardIds(payload.cardIds || []);
    };

    socket.on("legalMoves", handleLegal);
    return () => {
      socket.off("legalMoves", handleLegal);
    };
  }, [id, userId]);

  // A rejected optimistic play may have already been removed locally.
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !userId) return;

    const handleInvalidMove = (payload: {
      roomId: string;
      playerId: string;
      hand?: PlayingCard[];
    }) => {
      if (
        payload.roomId !== id ||
        payload.playerId !== userId ||
        !Array.isArray(payload.hand)
      ) {
        return;
      }

      setHand(payload.hand);
    };

    socket.on("invalidMove", handleInvalidMove);
    return () => {
      socket.off("invalidMove", handleInvalidMove);
    };
  }, [id, userId]);

  // --- Request legal moves on my turn ---
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !userId) return;

    const isMyTurn =
      gameInfo?.status === "playing" && gameInfo?.currentPlayerId === userId;

    if (!isMyTurn) {
      setLegalCardIds([]);
      return;
    }

    socket.emit("requestLegalMoves", { roomId: id, playerId: userId });
  }, [
    id,
    userId,
    gameInfo?.status,
    gameInfo?.currentPlayerId,
    gameInfo?.playedCards,
    hand,
  ]);

  // --- Bot played card on my behalf ---
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const onBotPlayed = (card: PlayingCard) => {
      if (card) setHand((prev) => prev.filter((c) => c.id !== card.id));
    };
    socket.on("botPlayedCard", onBotPlayed);
    return () => {
      socket.off("botPlayedCard", onBotPlayed);
    };
  }, []);

  // --- Leave only if the room never loads at all ---
  // Runs once on mount. If after a grace period we still have no room data,
  // bail back to the lobby. Depending on `room`/`router` here would restart the
  // timer on every render and risk navigation churn, so keep deps empty.
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!roomRef.current) router.replace("/(main)");
    }, 6000);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Helpers ---
  const getBids = (playerId: string): number | string | null => {
    if (!gameInfo?.handBids) return null;
    const bid =
      gameInfo.handBids
        .find((b) => b.playerId === playerId)
        ?.bids.find((b) => b.handNumber === gameInfo.handCount)?.bid || 0;
    return bid === 0 ? "-" : bid;
  };

  const getWins = (playerId: string): number | string | null => {
    if (!gameInfo?.handWins) return null;
    const win =
      gameInfo.handWins
        .find((w) => w.playerId === playerId)
        ?.wins.find((w) => w.handNumber === gameInfo.handCount)?.win || 0;
    return win === 0 ? "-" : win;
  };

  const getCumulativeRoundSum = (playerId: string) => {
    const s = gameInfo?.scoreBoard?.find((sc) => sc.playerId === playerId);
    if (!s) return 0;
    return (
      (s.roundSumOne || 0) +
      (s.roundSumTwo || 0) +
      (s.roundSumThree || 0) +
      (s.roundSumFour || 0)
    );
  };

  const handlePreLeave = () => {
    setShowPreLeave(true);
  };

  const handlePreLeaveContinue = () => {
    setShowPreLeave(false);
  };

  const handleLeaveRoom = () => {
    // Mark the user as inactive so the server keeps the room alive and puts a
    // bot in their seat. The room card will remain visible in the lobby with
    // "Continue" and "Leave" options. Permanent removal (leaveRoom) is handled
    // from the lobby card's Leave flow.
    const socket = getSocket();
    if (socket && userId)
      socket.emit("updateUserStatus", id, userId, "inactive");
    setShowPreLeave(false);
    router.replace("/(main)");
  };

  const handleExitFinished = () => {
    const socket = getSocket();
    if (socket && userId) socket.emit("updateUserStatus", id, userId, "left");
    router.replace("/(main)");
  };

  const handleLocalPlay = (cardId: string) => {
    setHand((prev) => prev.filter((c) => c.id !== cardId));
  };

  const handleEmojiSelect = (emoji: string) => {
    const socket = getSocket();
    if (!socket || !userId) return;
    socket.emit("sendEmoji", id, { playerId: userId, emoji });
    setShowEmoji(false);
  };

  const toggleMute = () => {
    setMuted((m) => {
      soundManager.setMuted(!m);
      return !m;
    });
  };

  const handleOpenChat = () => {
    const socket = getSocket();
    if (!socket || !room?.hasChat || !userId || showChat) return;

    socket.emit("toggleChatOpen", id, userId);
    setChatInputFocused(false);
    setShowChat(true);
  };

  const handleCloseChat = () => {
    const socket = getSocket();
    if (!socket || !room?.hasChat || !userId || !showChat) return;

    socket.emit("toggleChatOpen", id, userId);
    setChatInputFocused(false);
    setShowChat(false);
  };

  const handleToggleOrientation = () => {
    void ScreenOrientation.lockAsync(
      isPortrait
        ? ScreenOrientation.OrientationLock.LANDSCAPE
        : ScreenOrientation.OrientationLock.PORTRAIT_UP,
    ).catch(() => {});
  };

  const handleSendChatMessage = (content: string) => {
    const socket = getSocket();
    const message = content.trim();
    if (!socket || !room?.hasChat || !userId || !message) return;

    const player = room.users.find((roomUser) => roomUser.id === userId);
    if (!player) return;

    socket.emit("addChatMessage", id, {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      sender: {
        id: player.id,
        username: player.username,
        avatar: player.avatar,
        color: player.color,
      },
      content: message,
      timestamp: new Date(),
    });
  };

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

  const isMyBusy =
    room?.users.find((u) => u.id === userId)?.status === "busy" &&
    gameInfo?.status !== "finished";

  // True while a dealing animation is in flight (any seat still has cards
  // being dealt). Used to keep the bid modal hidden until dealing completes,
  // which matters most for the nines refill (3 -> 9) after trump selection.
  const isDealingActive = Object.values(dealingCards).some((c) => c > 0);
  const bidSum =
    gameInfo?.handBids?.reduce(
      (sum, handBid) =>
        sum +
        (handBid.bids.find((bid) => bid.handNumber === gameInfo.handCount)
          ?.bid ?? 0),
      0,
    ) ?? 0;
  const handSize =
    gameInfo?.status === "playing" ? gameInfo.currentHand : null;
  const stuffing =
    handSize !== null && handSize !== undefined && bidSum < handSize
      ? handSize - bidSum
      : 0;
  const tearing =
    handSize !== null && handSize !== undefined && bidSum > handSize
      ? bidSum - handSize
      : 0;

  const canLeave =
    gameInfo?.status !== "dealing" &&
    gameInfo?.status !== "trump" &&
    gameInfo?.status !== "bid" &&
    gameInfo?.status !== "choosingTrump";

  // The current player's hand sits along the bottom edge during these phases.
  // When it's visible the bottom player box is moved aside so the cards fit.
  const handVisible = !!(
    gameInfo &&
    userId &&
    (gameInfo.status === "playing" ||
      gameInfo.status === "bid" ||
      (gameInfo.status === "choosingTrump" &&
        gameInfo.currentPlayerId === userId))
  );

  const syncStatus = !gameInfo
    ? {
        title: "Waiting for players to sync",
        subtitle: "The game will start when everyone is connected.",
      }
    : revealInProgress
      ? {
          title: "Starting game",
          subtitle: "Dealing cards to everyone...",
        }
      : gameInfo.status === "dealing" && !gameInfo.dealerId
        ? {
            title: "Waiting for players to sync",
            subtitle: "The game will start when everyone is connected.",
          }
        : null;

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#98fbcb" size="large" />
        <Text style={styles.loadingText}>Loading room...</Text>
      </View>
    );
  }

  if (!user) {
    return <Redirect href={"/auth" as any} />;
  }

  if (!room) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loadingText}>Room not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar hidden />
      <SafeAreaView
        edges={["top", "bottom", "left", "right"]}
        style={{ flex: 1 }}
      >
        <View style={styles.boardArea}>
          {/* The oval felt. Clipped (overflow hidden) so only the table
              visuals live in here — controls/players/hand are siblings below
              so they are not cut off by the rounded border. */}
          <View style={[styles.board, isPortrait && styles.portraitBoard]}>
            <GameTable
              key={`table-${deckVersion}`}
              gameInfo={gameInfo}
              rotatedPlayers={rotatedPlayers}
              currentUserId={userId}
              isPortrait={isPortrait}
              dealingCards={dealingCards}
              visibleCards={visibleCards}
              frozenPlayedCards={frozenPlayedCards}
              winnerSeatIndex={winnerSeatIndex}
              suppressLastTrick={
                getTrickSignature(gameInfo?.lastPlayedCards) !== null &&
                getTrickSignature(gameInfo?.lastPlayedCards) ===
                  handledTrickSignatureRef.current
              }
            />
            <View
              style={[
                styles.tableMeta,
                isPortrait && styles.portraitTableMeta,
              ]}
              pointerEvents="none"
            >
              <Text style={styles.tableMetaText}>
                {t("rooms", "penalty")} {room.hisht}
              </Text>
              <Text style={styles.tableMetaText}>
                {t("createRoom", "gameType")}: {t("rooms", room.type)}
              </Text>
              {room.bet && room.bet !== "classic" ? (
                <Text style={styles.tableMetaText}>
                  {t("rooms", "bet")} {room.bet}
                </Text>
              ) : null}
              {gameInfo?.currentHand != null ? (
                <Text style={styles.tableMetaText}>
                  {t("gameTable", "distribution")} {gameInfo.currentHand}
                </Text>
              ) : null}
              {stuffing > 0 ? (
                <Text style={styles.tableMetaText}>
                  {t("gameTable", "stuffing")} {stuffing}
                </Text>
              ) : null}
              {tearing > 0 ? (
                <Text style={styles.tableMetaText}>
                  {t("gameTable", "tearing")} {tearing}
                </Text>
              ) : null}
            </View>
          </View>

          {/* Player boxes positioned around the table edges */}
          {rotatedPlayers.map((player, index) => {
            const position = SEAT_POSITIONS[index] ?? "bottom";
            const seatStyle = isPortrait
              ? portraitSeatStyles[position]
              : position === "bottom" && handVisible
                ? seatStyles.bottomWithHand
                : seatStyles[position];
            return (
              <View key={player.id} style={[styles.seat, seatStyle]}>
                <PlayerBox
                  player={player}
                  position={position}
                  isPortrait={isPortrait}
                  isCurrentUser={player.id === userId}
                  gameInfo={gameInfo}
                  bid={getBids(player.id)}
                  win={getWins(player.id)}
                  roundSum={normalizeScore(getCumulativeRoundSum(player.id))}
                  timerData={timerData}
                  timerProgress={timerProgress}
                  emoji={
                    emojiPopup && emojiPopup.playerId === player.id
                      ? emojiPopup.emoji
                      : null
                  }
                  messagePopup={messagePopups[player.id]?.message ?? null}
                />
              </View>
            );
          })}

          {/* Current player's hand */}
          {handVisible && userId && gameInfo && (
            <View
              style={[
                styles.handArea,
                isPortrait && styles.portraitHandArea,
              ]}
              pointerEvents="box-none"
            >
              <Hand
                key={`hand-${deckVersion}`}
                hand={
                  gameInfo.status === "choosingTrump" ? hand.slice(0, 3) : hand
                }
                gameInfo={gameInfo}
                userId={userId}
                socket={getSocket()}
                legalCardIds={legalCardIds}
                isTrickAnimating={frozenPlayedCards !== null}
                onLocalPlay={handleLocalPlay}
              />
            </View>
          )}

          {/* Top-left scoreboard button */}
          <Pressable
            style={[
              styles.iconBtn,
              styles.scoreBtn,
              isPortrait && styles.portraitTopButton,
            ]}
            onPress={() => setShowScoreboard(true)}
          >
            <MaterialCommunityIcons
              name="clipboard-text-outline"
              size={20}
              color="#00301b"
            />
          </Pressable>

          {/* Top-left share invite button for room creator in private rooms */}
          {room.status === "private" &&
            user &&
            room.creatorId === user._id &&
            !room.isActive && (
              <Pressable
                style={[
                  styles.iconBtn,
                  styles.shareBtn,
                  isPortrait && styles.portraitShareButton,
                ]}
                onPress={handleShareInvite}
                disabled={isGeneratingInvite}
              >
                {isGeneratingInvite ? (
                  <ActivityIndicator size="small" color="#00301b" />
                ) : (
                  <MaterialCommunityIcons
                    name="share-variant-outline"
                    size={20}
                    color="#00301b"
                  />
                )}
              </Pressable>
            )}

          {/* Orientation toggle — lets players rotate even with auto-rotate off */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isPortrait ? "Switch to landscape" : "Switch to portrait"
            }
            style={[
              styles.iconBtn,
              styles.rotateBtn,
              isPortrait && styles.portraitRotateButton,
            ]}
            onPress={handleToggleOrientation}
          >
            <MaterialCommunityIcons
              name={
                isPortrait ? "phone-rotate-landscape" : "phone-rotate-portrait"
              }
              size={20}
              color="#00301b"
            />
          </Pressable>

          {/* Last played cards — shows card backs, tap to see actual cards */}
          {/* Top-right close button */}
          <Pressable
            style={[
              styles.iconBtn,
              styles.closeBtn,
              isPortrait && styles.portraitTopRightButton,
              !canLeave && styles.disabled,
            ]}
            disabled={!canLeave}
            onPress={handlePreLeave}
          >
            <MaterialCommunityIcons name="close" size={20} color="#fff" />
          </Pressable>

          {/* Bottom-right controls */}
          <View
            style={[
              styles.bottomControls,
              isPortrait && styles.portraitBottomControls,
            ]}
          >
            {room.hasChat ? (
              <Pressable style={styles.ctrlBtn} onPress={handleOpenChat}>
                <MaterialCommunityIcons
                  name="message-text-outline"
                  size={20}
                  color="#00301b"
                />
                {chat?.unreadMessages &&
                userId &&
                (chat.unreadMessages[userId] ?? 0) > 0 ? (
                  <View style={styles.chatBadge}>
                    <Text style={styles.chatBadgeText}>
                      {chat.unreadMessages[userId]}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            ) : null}
            <Pressable style={styles.ctrlBtn} onPress={toggleMute}>
              <MaterialCommunityIcons
                name={muted ? "volume-off" : "volume-high"}
                size={20}
                color="#00301b"
              />
            </Pressable>
            <Pressable
              style={styles.ctrlBtn}
              onPress={() => setShowEmoji((s) => !s)}
            >
              <MaterialCommunityIcons
                name="emoticon-happy-outline"
                size={20}
                color="#00301b"
              />
            </Pressable>
          </View>

          {showChat && room.hasChat && (
            <View
              style={[
                styles.chatPanel,
                isPortrait && styles.portraitChatPanel,
                isPortrait &&
                  chatInputFocused && {
                  // Moving it to the top keeps every control clear of the
                  // keyboard, which overlays the window under edge-to-edge.
                  top: 8,
                  bottom: undefined,
                  height: Math.max(280, Math.min(windowHeight * 0.52, 430)),
                },
              ]}
            >
              <GameChat
                messages={messages}
                closeChat={handleCloseChat}
                sendMessage={handleSendChatMessage}
                title={t("gameChat", "title")}
                emptyLabel={t("gameChat", "noMessages")}
                placeholder={t("gameChat", "placeholder")}
                sendLabel={t("gameChat", "send")}
                onInputFocus={() => setChatInputFocused(true)}
                onInputBlur={() => setChatInputFocused(false)}
              />
            </View>
          )}

          {syncStatus && (
            <View style={styles.syncOverlay} pointerEvents="none">
              <ActivityIndicator color="#98fbcb" size="small" />
              <Text style={styles.syncTitle}>{syncStatus.title}</Text>
              <Text style={styles.syncSubtitle}>{syncStatus.subtitle}</Text>
            </View>
          )}

          {/* Emoji picker */}
          {showEmoji && (
            <View style={styles.emojiPicker}>
              {EMOJIS.map((e) => (
                <Pressable
                  key={e}
                  style={styles.emojiItem}
                  onPress={() => handleEmojiSelect(e)}
                >
                  <Text style={styles.emojiGlyph}>{e}</Text>
                </Pressable>
              ))}
            </View>
          )}

          {/* Your-turn popup */}
          {gameInfo?.status === "playing" &&
            gameInfo.currentPlayerId === userId &&
            (gameInfo.playedCards?.length ?? 0) <
              (rotatedPlayers.length || 4) && <TurnPopup phase="play" />}
          {gameInfo?.status === "bid" &&
            gameInfo.currentPlayerId === userId &&
            !isDealingActive && <TurnPopup phase="bid" />}
          {gameInfo?.status === "choosingTrump" &&
            gameInfo.currentPlayerId === userId && <TurnPopup phase="trump" />}

          {/* Joker popup — shown when first played card is a joker by someone else */}
          {(() => {
            const firstCard = gameInfo?.playedCards?.[0];
            if (!firstCard?.card?.joker) return null;
            if (firstCard.playerId === userId) return null;
            const jokerType = firstCard.card.type;
            if (jokerType === "pass") return null;
            const requested = firstCard.card.requestedSuit;
            const trump = gameInfo?.trumpCard?.suit;
            const isRealSuit = (s?: string) =>
              s === "hearts" ||
              s === "diamonds" ||
              s === "clubs" ||
              s === "spades";
            const normSuit =
              isRealSuit(trump) && requested === trump
                ? "trump"
                : requested === "pass"
                  ? "no trump"
                  : requested || "";
            const player = rotatedPlayers.find(
              (p) => p.id === firstCard.playerId,
            );
            return (
              <JokerPopup
                key={`joker-${firstCard.playerId}-${requested}`}
                username={player?.username ?? ""}
                requestedSuit={normSuit}
                type={jokerType as "need" | "takes"}
                isPortrait={isPortrait}
              />
            );
          })()}

          {/* Bid modal */}
          {gameInfo?.status === "bid" &&
            gameInfo.currentPlayerId === userId &&
            !isDealingActive && (
              <BidModal
                socket={getSocket()}
                roomId={id}
                currentHand={gameInfo.currentHand ?? 0}
                handCount={gameInfo.handCount ?? 0}
                currentPlayerId={userId}
                dealerId={gameInfo.dealerId ?? ""}
                handBids={gameInfo.handBids ?? null}
              />
            )}

          {/* Trump modal */}
          {gameInfo?.status === "choosingTrump" &&
            gameInfo.currentPlayerId === userId &&
            !gameInfo.trumpCard && (
              <TrumpModal socket={getSocket()} roomId={id} />
            )}
        </View>

        {/* Pre-leave overlay — outside clipped board so it fills the screen */}
        {showPreLeave && (
          <View style={styles.busyOverlay}>
            <Text style={styles.busyText}>Leave the game?</Text>
            <Text style={styles.busySubText}>
              You can continue playing or leave the room.
            </Text>
            <View style={styles.busyBtns}>
              <Pressable
                style={[styles.busyBtn, styles.busyContinue]}
                onPress={handlePreLeaveContinue}
              >
                <Text style={styles.busyBtnText}>Continue</Text>
              </Pressable>
              <Pressable
                style={[styles.busyBtn, styles.busyLeave]}
                onPress={handleLeaveRoom}
              >
                <Text style={styles.busyBtnText}>Leave</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Busy overlay (server-flagged away) */}
        {isMyBusy && !showPreLeave && (
          <View style={styles.busyOverlay}>
            <Text style={styles.busyText}>You are away</Text>
            <View style={styles.busyBtns}>
              <Pressable
                style={[styles.busyBtn, styles.busyContinue]}
                onPress={() => {
                  const socket = getSocket();
                  if (socket && userId)
                    socket.emit("updateUserStatus", id, userId, "active");
                }}
              >
                <Text style={styles.busyBtnText}>Continue</Text>
              </Pressable>
              <Pressable
                style={[styles.busyBtn, styles.busyLeave]}
                onPress={handlePreLeave}
              >
                <Text style={styles.busyBtnText}>Leave</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Finished mode */}
        {gameInfo?.status === "finished" && (
          <FinishedMode
            users={room.users}
            scoreBoard={gameInfo.scoreBoard}
            onExit={handleExitFinished}
          />
        )}
      </SafeAreaView>

      <ScoreBoardModal
        visible={showScoreboard}
        onClose={() => setShowScoreboard(false)}
        gameInfo={gameInfo}
        roomUsers={room.users}
        hisht={room.hisht}
      />
    </View>
  );
}

const seatStyles = StyleSheet.create({
  bottom: {
    bottom: 10,
    left: "50%",
    marginLeft: -48,
  },
  bottomWithHand: {
    // Shift to a lower-left empty spot, not into the left seat area.
    bottom: 16,
    left: 14,
  },
  left: {
    left: 6,
    top: "46%",
    marginTop: -44,
  },
  top: {
    top: 22,
    left: "50%",
    marginLeft: -48,
  },
  right: {
    right: 22,
    top: "46%",
    marginTop: -44,
  },
});

const portraitSeatStyles = StyleSheet.create({
  bottom: {
    bottom: 8,
    left: 8,
  },
  left: {
    left: 4,
    top: "36%",
    marginTop: -32,
  },
  top: {
    top: 8,
    left: "50%",
    marginLeft: -24,
  },
  right: {
    right: 4,
    top: "36%",
    marginTop: -32,
  },
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#000",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000",
    gap: 10,
  },
  loadingText: {
    color: "#9fb3aa",
    fontSize: 14,
  },
  syncOverlay: {
    position: "absolute",
    top: "38%",
    left: 24,
    right: 24,
    alignItems: "center",
    gap: 8,
    padding: 18,
    borderRadius: 14,
    backgroundColor: "rgba(5, 20, 14, 0.9)",
    borderWidth: 1,
    borderColor: "rgba(152, 251, 203, 0.35)",
    zIndex: 35,
  },
  syncTitle: {
    color: "#f1fff7",
    fontSize: 16,
    fontWeight: "700",
  },
  syncSubtitle: {
    color: "#9fb3aa",
    fontSize: 12,
    textAlign: "center",
  },
  boardArea: {
    flex: 1,
    position: "relative",
    backgroundColor: "#00301b",
  },
  board: {
    position: "absolute",
    top: 60,
    bottom: 60,
    left: 150,
    right: 150,
    backgroundColor: "#0a5132",
    borderRadius: 34,
    borderWidth: 4,
    borderColor: "#06351f",
    overflow: "hidden",
  },
  portraitBoard: {
    top: 18,
    bottom: "42%",
    left: 22,
    right: 22,
    borderRadius: 30,
    borderWidth: 4,
    borderColor: "#7fcfa8",
    overflow: "visible",
    shadowColor: "#98fbcb",
    shadowOpacity: 0.22,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  tableMeta: {
    position: "absolute",
    left: 8,
    bottom: 58,
    maxWidth: "70%",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    gap: 2,
    zIndex: 5,
  },
  portraitTableMeta: {
    left: 8,
    bottom: 8,
    maxWidth: "55%",
    paddingHorizontal: 5,
    paddingVertical: 4,
    gap: 1,
  },
  tableMetaText: {
    color: "#d1fae5",
    fontSize: 10,
    fontWeight: "600",
  },
  seat: {
    position: "absolute",
    zIndex: 10,
  },
  handArea: {
    position: "absolute",
    bottom: -10,
    left: 0,
    right: 0,
    minHeight: 122,
    paddingTop: 14,
    paddingBottom: 10,
    alignItems: "center",
    zIndex: 15,
    overflow: "visible",
  },
  portraitHandArea: {
    bottom: 112,
    left: 4,
    right: 4,
    minHeight: 112,
    paddingTop: 0,
    paddingBottom: 0,
  },
  iconBtn: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 30,
  },
  scoreBtn: {
    top: 28,
    left: 10,
    backgroundColor: "#03d163",
  },
  portraitTopButton: {
    top: 8,
    left: 8,
  },
  shareBtn: {
    top: 28,
    left: 58,
    backgroundColor: "#03d163",
  },
  portraitShareButton: {
    top: 8,
    left: 56,
  },
  closeBtn: {
    top: 28,
    right: 26,
    backgroundColor: "#e41639",
  },
  portraitTopRightButton: {
    top: 8,
    right: 8,
  },
  rotateBtn: {
    top: 28,
    right: 74,
    backgroundColor: "#0ea5e9",
  },
  portraitRotateButton: {
    top: 8,
    right: 56,
  },
  disabled: {
    opacity: 0.4,
  },
  iconText: {
    fontSize: 18,
  },
  closeIcon: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
  bottomControls: {
    position: "absolute",
    bottom: 10,
    right: 10,
    gap: 8,
    zIndex: 30,
  },
  portraitBottomControls: {
    flexDirection: "row",
    alignItems: "center",
  },
  ctrlBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#03d163",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  chatBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e41639",
    borderWidth: 1,
    borderColor: "#fff",
  },
  chatBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "800",
  },
  chatPanel: {
    position: "absolute",
    right: 58,
    bottom: 10,
    width: 320,
    maxHeight: "75%",
    zIndex: 50,
  },
  portraitChatPanel: {
    left: 12,
    right: 12,
    bottom: 62,
    width: "auto",
    maxHeight: "68%",
  },
  ctrlIcon: {
    fontSize: 18,
  },
  emojiPicker: {
    position: "absolute",
    bottom: 58,
    right: 10,
    backgroundColor: "rgba(6,36,26,0.97)",
    borderColor: "#7fcfa8",
    borderWidth: 1,
    borderRadius: 12,
    padding: 8,
    flexDirection: "row",
    flexWrap: "wrap",
    width: 180,
    gap: 4,
    zIndex: 40,
  },
  emojiItem: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  emojiGlyph: {
    fontSize: 24,
  },
  busyOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.82)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 90,
  },
  busyText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 8,
  },
  busySubText: {
    color: "#cbeede",
    fontSize: 13,
    textAlign: "center",
    marginBottom: 18,
    paddingHorizontal: 16,
  },
  busyBtns: {
    flexDirection: "row",
    gap: 12,
  },
  busyBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  busyContinue: {
    backgroundColor: "#03d163",
  },
  busyLeave: {
    backgroundColor: "#e41639",
  },
  busyBtnText: {
    color: "#fff",
    fontWeight: "800",
  },
});
