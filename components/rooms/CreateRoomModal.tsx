import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  Switch,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { getSocket } from "@/utils/socket";
import { useAuthStore } from "@/store/authStore";
import { useRoomStore } from "@/store/roomStore";
import { useJCoinsStore } from "@/store/jCoinsStore";
import { useUserStatsStore } from "@/store/userStatsStore";
import apiClient from "@/utils/axios";
import { useLanguage } from "@/context/LanguageContext";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

const PROGRESSION_LEVELS = [
  "novice",
  "amateur",
  "competent",
  "promising",
  "professional",
  "diabolical",
  "legend",
  "joker",
] as const;

// Default card preview - fan arrangement [back, numbered, picture, joker]
const DEFAULT_PREVIEW_CARDS = [
  require("@/assets/cards/card-back.png"),
  require("@/assets/cards/hearts-9.png"),
  require("@/assets/cards/hearts-k.png"),
  require("@/assets/cards/joker-red.png"),
];

// Default deck full preview for modal
const DEFAULT_DECK_SAMPLE_CARDS = [
  require("@/assets/cards/card-back.png"),
  require("@/assets/cards/joker-red.png"),
  require("@/assets/cards/joker-black.png"),
  require("@/assets/cards/hearts-a.png"),
  require("@/assets/cards/clubs-7.png"),
  require("@/assets/cards/spades-10.png"),
  require("@/assets/cards/hearts-j.png"),
  require("@/assets/cards/diamonds-q.png"),
  require("@/assets/cards/spades-a.png"),
];

interface DeckOption {
  _id: string;
  name: string;
  description?: string;
  cardBack: { url: string };
  requiredLevel: string;
  isDefault: boolean;
  previewImages?: string[];
}

const PLAYER_COLORS = [
  { value: "#ef4444", textColor: "#fff" },
  { value: "#3b82f6", textColor: "#fff" },
  { value: "#22c55e", textColor: "#fff" },
  { value: "#f59e0b", textColor: "#111" },
];

interface CreateRoomModalProps {
  visible: boolean;
  onClose: () => void;
}

type RoomType = "classic" | "nines";

interface DeckPreviewState {
  name: string;
  cards: (string | any)[]; // Can be URI strings or require() objects
}

// Card fan component - peacock tail arrangement
const DeckFan = ({ cards }: { cards: any[] }) => (
  <View style={{ height: 60, width: 80, position: "relative" }}>
    {cards.map((card, i) => (
      <Image
        key={i}
        source={typeof card === "string" ? { uri: card } : card}
        style={{
          width: 36,
          height: 50,
          position: "absolute",
          left: i * 12,
          top: 0,
          transform: [{ rotate: `${(i - 1.5) * 8}deg` }],
          zIndex: i,
        }}
        contentFit="contain"
      />
    ))}
  </View>
);

export default function CreateRoomModal({
  visible,
  onClose,
}: CreateRoomModalProps) {
  const { user, usersOnline } = useAuthStore();
  const { rooms } = useRoomStore();
  const { t } = useLanguage();
  const { jCoins, fetchJCoins } = useJCoinsStore();
  const { stats } = useUserStatsStore();

  const [name, setName] = useState("");
  const [type, setType] = useState<RoomType>("classic");
  const [status, setStatus] = useState<"public" | "private">("public");
  const [password, setPassword] = useState("");
  const [bet, setBet] = useState("");
  const [betError, setBetError] = useState("");
  const [hisht, setHisht] = useState<"200" | "500" | "900">("200");
  const [hasChat, setHasChat] = useState(false);
  const [selectedDeckId, setSelectedDeckId] = useState("default");
  const [decks, setDecks] = useState<DeckOption[]>([]);
  const [decksLoading, setDecksLoading] = useState(false);
  const [deckPreview, setDeckPreview] = useState<DeckPreviewState | null>(null);
  const [previewCardIndex, setPreviewCardIndex] = useState(0);
  const [previewTouchStartX, setPreviewTouchStartX] = useState<number | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const usersOnlineCount = usersOnline?.length ?? 0;
  const showChatToggle = usersOnlineCount > 100 || status === "private";
  const defaultRoomName = t("createRoom", "placeholder").replace(
    "{number}",
    String(rooms.length + 1),
  );

  useEffect(() => {
    if (visible) {
      fetchJCoins();
      setDecksLoading(true);
      apiClient
        .get("/card-decks")
        .then((response) => {
          setDecks(response.data?.decks ?? []);
        })
        .catch(() => setDecks([]))
        .finally(() => setDecksLoading(false));
    }
  }, [visible, fetchJCoins]);

  const getDeckFanCards = (deck?: DeckOption) => {
    if (!deck) {
      return DEFAULT_PREVIEW_CARDS;
    }
    return [
      deck.cardBack.url,
      ...(deck.previewImages?.slice(0, 3) ?? []),
    ].slice(0, 4);
  };

  const getDeckPreviewCards = (deck?: DeckOption) => {
    if (!deck) {
      return DEFAULT_DECK_SAMPLE_CARDS;
    }
    return [deck.cardBack.url, ...(deck.previewImages ?? [])].slice(0, 9);
  };

  const handlePreviewSwipe = (startX: number, endX: number) => {
    const deltaX = endX - startX;
    const SWIPE_THRESHOLD = 50;

    if (Math.abs(deltaX) > SWIPE_THRESHOLD && deckPreview) {
      if (deltaX < 0) {
        // Swipe left - next card
        setPreviewCardIndex((prev) =>
          prev < deckPreview.cards.length - 1 ? prev + 1 : 0,
        );
      } else {
        // Swipe right - previous card
        setPreviewCardIndex((prev) =>
          prev > 0 ? prev - 1 : deckPreview.cards.length - 1,
        );
      }
    }
  };

  const reset = () => {
    setName("");
    setType("classic");
    setStatus("public");
    setPassword("");
    setBet("");
    setBetError("");
    setHisht("200");
    setHasChat(false);
    setSelectedDeckId("default");
    setDeckPreview(null);
    setPreviewCardIndex(0);
    setPreviewTouchStartX(null);
    setError(null);
    setIsSubmitting(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleCreate = async () => {
    if (!user) return;

    if (user.isGuest) {
      setError(t("createRoom", "errors.guest"));
      return;
    }

    const roomInUse = rooms.find((room) =>
      room.users.some((u) => u.id === user._id),
    );
    if (roomInUse) {
      setError(t("createRoom", "errors.alreadyInRoom"));
      return;
    }

    if (status === "private" && !password.trim()) {
      setError(t("createRoom", "errors.passwordRequired"));
      return;
    }

    if (bet && parseInt(bet) < 50) {
      setBetError(t("createRoom", "errors.minimumBet"));
      return;
    }

    await fetchJCoins();
    const currentJCoins = useJCoinsStore.getState().jCoins;

    if (bet && currentJCoins && parseInt(bet) > currentJCoins.raw) {
      setBetError(t("createRoom", "errors.notEnoughCoins"));
      return;
    }

    if (currentJCoins && currentJCoins.raw < 100) {
      setError(t("createRoom", "errors.needCoins"));
      return;
    }

    const socket = getSocket();
    if (!socket) {
      setError(t("createRoom", "errors.notConnected"));
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const roomData = {
      id: `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: name.trim() || defaultRoomName,
      type,
      status,
      password: status === "private" ? password.trim() : null,
      bet: bet ? bet.trim() : null,
      hisht,
      hasChat: showChatToggle ? hasChat : false,
      selectedDeckId,
      creatorId: user._id,
      createdAt: new Date(),
      users: [
        {
          id: user._id,
          username: user.username,
          status: "active" as const,
          isGuest: user.isGuest,
          avatar: user.avatar,
          botAvatar: null,
          color:
            PLAYER_COLORS[Math.floor(Math.random() * PLAYER_COLORS.length)],
        },
      ],
    };

    socket.emit("addRoom", roomData, user._id);
    setIsSubmitting(false);
    handleClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View className="flex-1 items-center justify-center px-4">
        {/* Backdrop */}
        <TouchableOpacity
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.6)",
          }}
          activeOpacity={1}
          onPress={handleClose}
        />
        {/* Modal content */}
        <View
          className="bg-gray-900 rounded-2xl border border-gray-700 w-full max-w-lg"
          style={{ maxHeight: "90%" }}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View className="flex-row items-center justify-between px-6 pt-5 pb-4 border-b border-gray-800">
              <Text className="text-white text-lg font-bold">
                {t("createRoom", "title")}
              </Text>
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

              {/* Game type */}
              <View className="gap-2">
                <Text className="text-gray-400 text-sm font-medium">
                  {t("createRoom", "gameType")}
                </Text>
                <View className="flex-row gap-3">
                  {(["classic", "nines"] as RoomType[]).map((roomType) => (
                    <TouchableOpacity
                      key={roomType}
                      onPress={() => setType(roomType)}
                      className={`flex-1 py-3 rounded-xl items-center border ${type === roomType ? "bg-primary-500 border-primary-500" : "border-gray-700 bg-gray-800"}`}
                    >
                      <Text
                        className={`font-semibold capitalize text-sm ${type === roomType ? "text-gray-950" : "text-gray-400"}`}
                      >
                        {roomType === "classic"
                          ? t("rooms", "classic")
                          : t("rooms", "nines")}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Status (Public/Private) */}
              <View className="gap-2">
                <Text className="text-gray-400 text-sm font-medium">
                  {t("createRoom", "roomStatus")}
                </Text>
                <View className="flex-row gap-3">
                  {(["public", "private"] as const).map((s) => (
                    <TouchableOpacity
                      key={s}
                      onPress={() => setStatus(s)}
                      className={`flex-1 py-3 rounded-xl items-center border ${status === s ? "bg-primary-500 border-primary-500" : "border-gray-700 bg-gray-800"}`}
                    >
                      <View className="flex-row items-center gap-2">
                        <Text className="text-sm">
                          {s === "public" ? "🌐" : "🔒"}
                        </Text>
                        <Text
                          className={`font-semibold capitalize text-sm ${status === s ? "text-gray-950" : "text-gray-400"}`}
                        >
                          {s === "public"
                            ? t("createRoom", "public")
                            : t("createRoom", "private")}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Room name */}
              <View className="gap-2">
                <Text className="text-gray-400 text-sm font-medium">
                  {t("createRoom", "roomName")}{" "}
                  <Text className="text-gray-500">
                    {t("createRoom", "optional")}
                  </Text>
                </Text>
                <TextInput
                  className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
                  placeholder={defaultRoomName}
                  placeholderTextColor="#6b7280"
                  value={name}
                  onChangeText={setName}
                  maxLength={30}
                />
              </View>

              {/* Password (conditional) */}
              {status === "private" && (
                <View className="gap-2">
                  <Text className="text-gray-400 text-sm font-medium">
                    {t("createRoom", "password")}
                  </Text>
                  <TextInput
                    className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
                    placeholder={t("createRoom", "passwordPlaceholder")}
                    placeholderTextColor="#6b7280"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                  />
                </View>
              )}

              {/* Bet */}
              <View className="gap-2">
                <Text className="text-gray-400 text-sm font-medium">
                  {t("createRoom", "bet")}{" "}
                  <Text className="text-gray-500">
                    {t("createRoom", "optional")}
                  </Text>
                </Text>
                <View>
                  <TextInput
                    className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
                    placeholder={t("createRoom", "betPlaceholder")}
                    placeholderTextColor="#6b7280"
                    value={bet}
                    onChangeText={(value) => {
                      setBet(value);
                      setBetError("");
                    }}
                    keyboardType="numeric"
                  />
                  <View className="flex-row items-center gap-1 mt-1.5 px-1">
                    <Text className="text-gray-500 text-xs">
                      {t("createRoom", "minBet")}
                    </Text>
                    <Image
                      source={{ uri: `${API_URL}/coin1.png` }}
                      style={{ width: 14, height: 14 }}
                      contentFit="contain"
                    />
                  </View>
                  {betError && (
                    <Text className="text-red-400 text-xs mt-1 px-1">
                      {betError}
                    </Text>
                  )}
                </View>
              </View>

              {/* Hisht */}
              <View className="gap-2">
                <Text className="text-gray-400 text-sm font-medium">
                  {t("createRoom", "penaltyPoints")}
                </Text>
                <View className="flex-row gap-2">
                  {(["200", "500", "900"] as const).map((h) => (
                    <TouchableOpacity
                      key={h}
                      onPress={() => setHisht(h)}
                      className={`flex-1 py-3 rounded-xl items-center border ${hisht === h ? "bg-primary-500 border-primary-500" : "border-gray-700 bg-gray-800"}`}
                    >
                      <Text
                        className={`font-bold text-sm ${hisht === h ? "text-gray-950" : "text-gray-400"}`}
                      >
                        {h}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Card Decks */}
              {(() => {
                const userLevel = stats?.level ?? "novice";
                const userLevelIdx = PROGRESSION_LEVELS.indexOf(userLevel);
                const nextLevel =
                  userLevelIdx < PROGRESSION_LEVELS.length - 1
                    ? PROGRESSION_LEVELS[userLevelIdx + 1]
                    : null;

                const availableDecks = decks.filter(
                  (d) =>
                    PROGRESSION_LEVELS.indexOf(
                      d.requiredLevel as (typeof PROGRESSION_LEVELS)[number],
                    ) <= userLevelIdx,
                );

                const previewDecks = nextLevel
                  ? decks.filter((d) => d.requiredLevel === nextLevel)
                  : [];

                if (decksLoading || decks.length > 0) {
                  return (
                    <View className="gap-2">
                      <Text className="text-gray-400 text-sm font-medium">
                        {t("createRoom", "cardDeck")}
                      </Text>
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ gap: 12 }}
                        scrollEnabled={true}
                        nestedScrollEnabled={true}
                        removeClippedSubviews={false}
                      >
                        {/* Default deck */}
                        <TouchableOpacity
                          onPress={() => setSelectedDeckId("default")}
                          className={`w-32 rounded-xl border p-3 relative ${selectedDeckId === "default" ? "bg-primary-500/20 border-primary-500" : "border-gray-700 bg-gray-800"}`}
                        >
                          {/* Preview button */}
                          <TouchableOpacity
                            onPress={(e) => {
                              e.stopPropagation();
                              setDeckPreview({
                                name: "Default",
                                cards: DEFAULT_DECK_SAMPLE_CARDS,
                              });
                              setPreviewCardIndex(0);
                            }}
                            className="absolute top-2 right-2 z-10 bg-gray-900/80 rounded-full p-1.5"
                          >
                            <Text className="text-xs">🔍</Text>
                          </TouchableOpacity>

                          <View className="items-center gap-2">
                            <DeckFan cards={DEFAULT_PREVIEW_CARDS} />
                            <Text
                              className={`text-xs font-medium text-center ${selectedDeckId === "default" ? "text-primary-400" : "text-gray-400"}`}
                              numberOfLines={2}
                            >
                              {t("createRoom", "defaultDeck")}
                            </Text>
                          </View>
                        </TouchableOpacity>

                        {/* Available decks */}
                        {availableDecks.map((deck) => (
                          <TouchableOpacity
                            key={deck._id}
                            onPress={() => setSelectedDeckId(deck._id)}
                            className={`w-32 rounded-xl border p-3 relative ${selectedDeckId === deck._id ? "bg-primary-500/20 border-primary-500" : "border-gray-700 bg-gray-800"}`}
                          >
                            {/* Preview button */}
                            <TouchableOpacity
                              onPress={(e) => {
                                e.stopPropagation();
                                setDeckPreview({
                                  name: deck.name,
                                  cards: getDeckPreviewCards(deck),
                                });
                                setPreviewCardIndex(0);
                              }}
                              className="absolute top-2 right-2 z-10 bg-gray-900/80 rounded-full p-1.5"
                            >
                              <Text className="text-xs">🔍</Text>
                            </TouchableOpacity>

                            <View className="items-center gap-2">
                              <DeckFan cards={getDeckFanCards(deck)} />
                              <Text
                                className={`text-xs font-medium text-center ${selectedDeckId === deck._id ? "text-primary-400" : "text-gray-400"}`}
                                numberOfLines={2}
                              >
                                {deck.name}
                              </Text>
                            </View>
                          </TouchableOpacity>
                        ))}

                        {/* Locked preview decks */}
                        {previewDecks.map((deck) => (
                          <View key={deck._id} style={{ width: 128 }}>
                            <View className="w-32 rounded-xl border border-gray-700 bg-gray-800/50 p-3 opacity-50 relative">
                              <View className="items-center gap-2">
                                <View className="relative">
                                  <DeckFan cards={getDeckFanCards(deck)} />
                                  <View className="absolute inset-0 items-center justify-center">
                                    <Text className="text-2xl">🔒</Text>
                                  </View>
                                </View>
                                <Text
                                  className="text-xs font-medium text-center text-gray-500"
                                  numberOfLines={2}
                                >
                                  {deck.name}
                                </Text>
                                <Text className="text-xs text-gray-600 capitalize">
                                  {nextLevel}
                                </Text>
                              </View>
                              <TouchableOpacity
                                onPress={() => {
                                  setDeckPreview({
                                    name: deck.name,
                                    cards: getDeckPreviewCards(deck),
                                  });
                                  setPreviewCardIndex(0);
                                }}
                                style={{
                                  position: "absolute",
                                  top: 8,
                                  right: 8,
                                  zIndex: 10,
                                }}
                                className="bg-gray-900/80 rounded-full p-1.5"
                                activeOpacity={0.7}
                              >
                                <Text className="text-xs">🔍</Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        ))}
                      </ScrollView>
                    </View>
                  );
                }
                return null;
              })()}

              {/* Chat toggle (conditional) */}
              {showChatToggle && (
                <View className="flex-row items-center justify-between py-2">
                  <View className="gap-0.5">
                    <Text className="text-white font-medium text-sm">
                      {t("createRoom", "enableChat")}
                    </Text>
                    <Text className="text-gray-500 text-xs">
                      {status === "private"
                        ? t("createRoom", "chatPrivate")
                        : t("createRoom", "chatOnline").replace(
                            "{count}",
                            String(usersOnlineCount),
                          )}
                    </Text>
                  </View>
                  <Switch
                    value={hasChat}
                    onValueChange={setHasChat}
                    trackColor={{ false: "#374151", true: "#7fcfa8" }}
                    thumbColor={hasChat ? "#111827" : "#9ca3af"}
                  />
                </View>
              )}

              {/* Create button */}
              <TouchableOpacity
                onPress={handleCreate}
                disabled={isSubmitting}
                className="bg-primary-500 rounded-xl py-4 items-center mt-2"
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#111827" />
                ) : (
                  <Text className="text-gray-950 font-bold text-base">
                    {t("createRoom", "createButton")}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>

      {/* Deck Preview Modal */}
      {deckPreview && (
        <Modal
          visible={true}
          transparent
          animationType="fade"
          onRequestClose={() => setDeckPreview(null)}
        >
          <TouchableOpacity
            className="flex-1 bg-black/80 items-center justify-center px-4"
            activeOpacity={1}
            onPress={() => setDeckPreview(null)}
          >
            <TouchableOpacity
              activeOpacity={1}
              className="bg-gray-900 rounded-2xl border border-gray-700 w-full max-w-md"
              style={{ maxHeight: "80%" }}
            >
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ padding: 24, gap: 16 }}
              >
                {/* Preview Header */}
                <View className="flex-row items-center justify-between">
                  <View className="flex-1">
                    <Text className="text-white text-lg font-bold">
                      {deckPreview.name}
                    </Text>
                    <Text className="text-gray-400 text-xs mt-0.5">
                      {t("createRoom", "previewHint")}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setDeckPreview(null)}
                    className="w-8 h-8 items-center justify-center rounded-full bg-gray-800"
                  >
                    <Text className="text-gray-400 text-base">✕</Text>
                  </TouchableOpacity>
                </View>

                {/* Card Display */}
                <View className="items-center gap-4">
                  <View className="flex-row items-center gap-4">
                    {/* Previous Button */}
                    <TouchableOpacity
                      onPress={() =>
                        setPreviewCardIndex((prev) =>
                          prev > 0 ? prev - 1 : deckPreview.cards.length - 1,
                        )
                      }
                      className="w-10 h-10 items-center justify-center rounded-full bg-gray-800"
                      disabled={deckPreview.cards.length <= 1}
                    >
                      <Text className="text-white text-lg">‹</Text>
                    </TouchableOpacity>

                    {/* Card Image */}
                    <View
                      className="items-center"
                      onTouchStart={(e) => {
                        setPreviewTouchStartX(e.nativeEvent.pageX);
                      }}
                      onTouchEnd={(e) => {
                        if (previewTouchStartX !== null) {
                          handlePreviewSwipe(
                            previewTouchStartX,
                            e.nativeEvent.pageX,
                          );
                          setPreviewTouchStartX(null);
                        }
                      }}
                    >
                      <Image
                        source={
                          typeof deckPreview.cards[previewCardIndex] ===
                          "string"
                            ? { uri: deckPreview.cards[previewCardIndex] }
                            : deckPreview.cards[previewCardIndex]
                        }
                        style={{ width: 180, height: 252 }}
                        contentFit="contain"
                      />
                    </View>

                    {/* Next Button */}
                    <TouchableOpacity
                      onPress={() =>
                        setPreviewCardIndex((prev) =>
                          prev < deckPreview.cards.length - 1 ? prev + 1 : 0,
                        )
                      }
                      className="w-10 h-10 items-center justify-center rounded-full bg-gray-800"
                      disabled={deckPreview.cards.length <= 1}
                    >
                      <Text className="text-white text-lg">›</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Card Counter */}
                  <Text className="text-gray-400 text-sm">
                    {previewCardIndex + 1} / {deckPreview.cards.length}
                  </Text>

                  {/* Thumbnail Strip */}
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8 }}
                  >
                    {deckPreview.cards.map((card, idx) => (
                      <TouchableOpacity
                        key={idx}
                        onPress={() => setPreviewCardIndex(idx)}
                        className={`rounded-lg border-2 ${idx === previewCardIndex ? "border-primary-500" : "border-gray-700"}`}
                      >
                        <Image
                          source={
                            typeof card === "string" ? { uri: card } : card
                          }
                          style={{ width: 56, height: 78 }}
                          contentFit="contain"
                        />
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </ScrollView>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      )}
    </Modal>
  );
}
