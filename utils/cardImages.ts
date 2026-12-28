// Static asset maps for cards, bots and the default avatar.
// Metro requires literal require() calls, so every asset is mapped explicitly.

import { Image } from "expo-image";
import type { PlayingCard } from "./gameTypes";

export const cardBack = require("../assets/cards/card-back.png");
export const defaultAvatar = require("../assets/images/default-avatar.jpeg");

const cardImages: Record<string, number> = {
  "clubs-7": require("../assets/cards/clubs-7.png"),
  "clubs-8": require("../assets/cards/clubs-8.png"),
  "clubs-9": require("../assets/cards/clubs-9.png"),
  "clubs-10": require("../assets/cards/clubs-10.png"),
  "clubs-j": require("../assets/cards/clubs-j.png"),
  "clubs-q": require("../assets/cards/clubs-q.png"),
  "clubs-k": require("../assets/cards/clubs-k.png"),
  "clubs-a": require("../assets/cards/clubs-a.png"),
  "diamonds-6": require("../assets/cards/diamonds-6.png"),
  "diamonds-7": require("../assets/cards/diamonds-7.png"),
  "diamonds-8": require("../assets/cards/diamonds-8.png"),
  "diamonds-9": require("../assets/cards/diamonds-9.png"),
  "diamonds-10": require("../assets/cards/diamonds-10.png"),
  "diamonds-j": require("../assets/cards/diamonds-j.png"),
  "diamonds-q": require("../assets/cards/diamonds-q.png"),
  "diamonds-k": require("../assets/cards/diamonds-k.png"),
  "diamonds-a": require("../assets/cards/diamonds-a.png"),
  "hearts-6": require("../assets/cards/hearts-6.png"),
  "hearts-7": require("../assets/cards/hearts-7.png"),
  "hearts-8": require("../assets/cards/hearts-8.png"),
  "hearts-9": require("../assets/cards/hearts-9.png"),
  "hearts-10": require("../assets/cards/hearts-10.png"),
  "hearts-j": require("../assets/cards/hearts-j.png"),
  "hearts-q": require("../assets/cards/hearts-q.png"),
  "hearts-k": require("../assets/cards/hearts-k.png"),
  "hearts-a": require("../assets/cards/hearts-a.png"),
  "spades-7": require("../assets/cards/spades-7.png"),
  "spades-8": require("../assets/cards/spades-8.png"),
  "spades-9": require("../assets/cards/spades-9.png"),
  "spades-10": require("../assets/cards/spades-10.png"),
  "spades-j": require("../assets/cards/spades-j.png"),
  "spades-q": require("../assets/cards/spades-q.png"),
  "spades-k": require("../assets/cards/spades-k.png"),
  "spades-a": require("../assets/cards/spades-a.png"),
  "joker-black": require("../assets/cards/joker-black.png"),
  "joker-red": require("../assets/cards/joker-red.png"),
};

const botImages: Record<string, number> = {
  "bot-1": require("../assets/bots/bot-1.jpeg"),
  "bot-2": require("../assets/bots/bot-2.jpeg"),
  "bot-3": require("../assets/bots/bot-3.jpeg"),
  "bot-4": require("../assets/bots/bot-4.jpeg"),
  "bot-5": require("../assets/bots/bot-5.jpeg"),
  "bot-6": require("../assets/bots/bot-6.jpeg"),
  "bot-7": require("../assets/bots/bot-7.jpeg"),
  "bot-8": require("../assets/bots/bot-8.jpeg"),
  "bot-9": require("../assets/bots/bot-9.jpeg"),
  "bot-10": require("../assets/bots/bot-10.jpeg"),
  "bot-11": require("../assets/bots/bot-11.jpeg"),
  "bot-12": require("../assets/bots/bot-12.jpeg"),
  "bot-13": require("../assets/bots/bot-13.jpeg"),
  "bot-14": require("../assets/bots/bot-14.jpeg"),
  "bot-15": require("../assets/bots/bot-15.jpeg"),
  "bot-16": require("../assets/bots/bot-16.jpeg"),
  "bot-17": require("../assets/bots/bot-17.jpeg"),
  "bot-18": require("../assets/bots/bot-18.jpeg"),
  "bot-19": require("../assets/bots/bot-19.jpeg"),
  "bot-20": require("../assets/bots/bot-20.jpeg"),
  "bot-21": require("../assets/bots/bot-21.jpeg"),
};

const API_URL = process.env.EXPO_PUBLIC_API_URL;

interface DeckImageItem {
  url: string;
  rank: string;
  suit: string;
}

interface DeckPayload {
  cardBack?: { url: string };
  cardImages?: DeckImageItem[];
}

const toDeckKey = (rank?: string | null, suit?: string | null) =>
  `${String(rank ?? "")}|${String(suit ?? "")}`;

const normalizeAssetUrl = (url?: string | null): string | null => {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (!API_URL) return url;
  return `${API_URL.replace(/\/+$/, "")}/${url.replace(/^\/+/, "")}`;
};

let activeDeckId = "default";
let activeDeckCardBackUrl: string | null = null;
let activeDeckMap = new Map<string, string>();

const getBundledCardImage = (card: PlayingCard) => {
  if (card.joker) {
    return card.color === "black"
      ? cardImages["joker-black"]
      : cardImages["joker-red"];
  }
  const key = `${card.suit}-${card.rank?.toLowerCase()}`;
  return cardImages[key] ?? cardBack;
};

// Warm the image cache as soon as a custom deck is selected so the first cards
// dealt do not render blank while their remote images download.
const prefetchDeckImages = (urls: string[]) => {
  if (urls.length === 0) return;
  void Image.prefetch(urls, { cachePolicy: "memory-disk" });
};

export const clearActiveDeckImages = () => {
  activeDeckId = "default";
  activeDeckCardBackUrl = null;
  activeDeckMap = new Map<string, string>();
};

export const setActiveDeckImages = (deckId: string, payload?: DeckPayload) => {
  if (!deckId || deckId === "default" || !payload?.cardImages?.length) {
    clearActiveDeckImages();
    return;
  }

  const nextMap = new Map<string, string>();

  for (const img of payload.cardImages) {
    const normalized = normalizeAssetUrl(img.url);
    if (!normalized) continue;
    nextMap.set(toDeckKey(img.rank, img.suit), normalized);
  }

  if (nextMap.size === 0) {
    clearActiveDeckImages();
    return;
  }

  activeDeckId = deckId;
  activeDeckMap = nextMap;
  activeDeckCardBackUrl = normalizeAssetUrl(payload.cardBack?.url);

  prefetchDeckImages([
    ...nextMap.values(),
    ...(activeDeckCardBackUrl ? [activeDeckCardBackUrl] : []),
  ]);
};

export const getCardBackImage = () => {
  if (activeDeckId !== "default" && activeDeckCardBackUrl) {
    return { uri: activeDeckCardBackUrl };
  }

  return cardBack;
};

// Resolve a playing card to its bundled image source.
export const getCardImage = (card: PlayingCard | null | undefined) => {
  if (!card) return cardBack;

  if (activeDeckId !== "default" && activeDeckMap.size > 0) {
    const targetRank = card.joker ? "JOKER" : card.rank;
    const targetSuit = card.joker ? card.color : card.suit;
    const deckUrl = activeDeckMap.get(toDeckKey(targetRank, targetSuit));

    if (deckUrl) return { uri: deckUrl };
  }

  return getBundledCardImage(card);
};

// Resolve a user / bot avatar to an Image source object.
export const getAvatarSource = (
  avatar: string | null | undefined,
  botAvatar?: string | null,
) => {
  // Bot avatars are referenced by path like "/bots/bot-3.jpeg".
  const resolveBot = (val?: string | null) => {
    if (!val) return null;
    const match = val.match(/bot-\d+/);
    if (match && botImages[match[0]]) return botImages[match[0]];
    return null;
  };

  if (avatar) {
    if (avatar.includes("default-avatar.jpeg")) return defaultAvatar;
    const bot = resolveBot(avatar);
    if (bot) return bot;
    if (avatar.startsWith("http")) return { uri: avatar };
    return { uri: `${API_URL}${avatar}` };
  }

  const bot = resolveBot(botAvatar);
  if (bot) return bot;

  return defaultAvatar;
};

// Resolve an in-game seat's avatar. A seat shows the local bot face when the
// occupant is away (status !== "active") or when it is actually a replacement
// bot (isBot + botAvatar set). Active real players always keep their real
// avatar, even if a botAvatar is present.
export const getPlayerAvatarSource = (player: {
  avatar?: string | null;
  botAvatar?: string | null;
  status?: string;
  isBot?: boolean;
}) => {
  const isActiveSeat =
    player.status === "active" || typeof player.status === "undefined";
  const showBotAvatar =
    !isActiveSeat || Boolean(player.isBot && player.botAvatar);
  if (showBotAvatar) {
    return getAvatarSource(null, player.botAvatar || "/bots/bot-1.jpeg");
  }
  return getAvatarSource(player.avatar, player.botAvatar);
};

// Resolve a lobby room-card seat's avatar. A real player keeps their real
// avatar while merely away (inactive); only seats that are actually left or
// occupied by a replacement bot (isBot + botAvatar) show the local bot face.
export const getCardAvatarSource = (player: {
  avatar?: string | null;
  botAvatar?: string | null;
  status?: string;
  isBot?: boolean;
}) => {
  const showBotAvatar =
    player.status === "left" || Boolean(player.isBot && player.botAvatar);
  if (showBotAvatar) {
    return getAvatarSource(null, player.botAvatar || "/bots/bot-1.jpeg");
  }
  return getAvatarSource(player.avatar, player.botAvatar);
};
