// Shared game types for the native game room.
// Mirrors the browser client's interfaces (joker_client/utils/interfaces.ts)
// so the front-end can hook into the same backend socket payloads.

export interface PlayingCard {
  id: string;
  suit: string;
  rank: string;
  strength: number;
  joker?: boolean;
  color?: string;
  type?: "need" | "pass" | "takes";
  requestedSuit?: string;
}

export interface PlayedCard {
  playerId: string;
  playerIndex: number;
  card: PlayingCard;
}

export interface HandBid {
  playerId: string;
  bids: {
    gameHand: number;
    handNumber: number;
    bid: number;
  }[];
}

export interface HandWin {
  playerId: string;
  wins: {
    gameHand: number;
    handNumber: number;
    win: number;
  }[];
}

export interface HandPoint {
  playerId: string;
  points: {
    gameHand: number;
    handNumber: number;
    point: number;
  }[];
}

export interface Round {
  id: number;
  gameHand: number;
  handNumber: number;
  bid: number | null;
  win: number | null;
  points: {
    value: number;
    isCut: boolean;
    isBonus: boolean;
  };
}

export interface ScoreBoard {
  playerId: string;
  roundOne: Round[];
  roundSumOne: number;
  roundTwo: Round[];
  roundSumTwo: number;
  roundThree: Round[];
  roundSumThree: number;
  roundFour: Round[];
  roundSumFour: number;
  totalSum: number;
}

export interface GameInfo {
  id: string | null;
  roomId: string;
  status:
    | "trump"
    | "choosingTrump"
    | "waiting"
    | "dealing"
    | "bid"
    | "playing"
    | "finished"
    | string;
  players: string[] | null;
  dealerId: string | null;
  currentPlayerId: string | null;
  currentHand: number | null;
  handCount: number | null;
  trumpCard?: PlayingCard | null;
  hands?: { hand: PlayingCard[]; playerId: string }[] | null;
  handBids?: HandBid[] | null;
  handWins?: HandWin[] | null;
  handPoints?: HandPoint[] | null;
  playedCards?: PlayedCard[] | null;
  lastPlayedCards?: PlayedCard[] | null;
  scoreBoard?: ScoreBoard[] | null;
}

export interface ChatUser {
  id: string;
  username: string;
  avatar: string | null;
  color: { value: string; textColor: string } | null;
}

export interface ChatMessage {
  id: string;
  sender: ChatUser;
  content: string;
  timestamp: Date;
}

export interface ChatRoom {
  roomId: string;
  unreadMessages: { [userId: string]: number };
  messages: ChatMessage[];
  hasChatOpen: { [userId: string]: boolean };
}

export interface TimerData {
  duration: number;
  startedAt: number;
  sourceStartedAt: number;
  playerId: string;
  type: string;
}

export interface EmojiPopupData {
  playerId: string;
  emoji: string;
  timestamp: Date;
}
