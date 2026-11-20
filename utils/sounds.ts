// Sound manager backed by expo-audio.
//
// We create one reusable AudioPlayer per sound (mirrors the browser
// SoundManager which keeps one HTMLAudioElement per effect). Players are
// created lazily on the first play so the module stays cheap to import.

import { createAudioPlayer, setAudioModeAsync, AudioPlayer } from "expo-audio";

type SoundName =
  | "dealCard"
  | "dealerReveal"
  | "revealCards"
  | "playCard"
  | "playJoker"
  | "winCards"
  | "slideUnder"
  | "gameFinished"
  // Legacy aliases used by some call sites.
  | "bid"
  | "win"
  | "lose";

// Static require() map — expo-audio (like expo-image) needs the bundled asset
// module, not a string path.
const SOUND_SOURCES: Record<string, number> = {
  dealCard: require("../assets/sounds/deal-card.mp3"),
  dealerReveal: require("../assets/sounds/dealer-reveal.mp3"),
  revealCards: require("../assets/sounds/reveal-cards.mp3"),
  playCard: require("../assets/sounds/play-card.mp3"),
  playJoker: require("../assets/sounds/play-joker.mp3"),
  winCards: require("../assets/sounds/win-cards.mp3"),
  slideUnder: require("../assets/sounds/slide-under.mp3"),
  gameFinished: require("../assets/sounds/game-finished.mp3"),
};

// Map legacy/alias names onto a concrete source key.
const ALIASES: Record<string, keyof typeof SOUND_SOURCES> = {
  win: "winCards",
  lose: "gameFinished",
  bid: "slideUnder",
};

// Per-sound playback rate, matching the browser tuning.
const PLAYBACK_RATE: Record<string, number> = {
  dealCard: 2,
  dealerReveal: 1.7,
};

class SoundManager {
  private players: Partial<Record<string, AudioPlayer>> = {};
  private dealPlayers: AudioPlayer[] = [];
  private dealPlayerIndex = 0;
  private isMuted = false;
  private isAppActive = true;
  private configured = false;

  private ensureAudioMode() {
    if (this.configured) return;
    this.configured = true;
    // Allow playback even when the device ringer switch is silent (iOS).
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
    }).catch(() => {});
  }

  private getPlayer(key: keyof typeof SOUND_SOURCES): AudioPlayer | null {
    const existing = this.players[key];
    if (existing) return existing;
    const source = SOUND_SOURCES[key];
    if (!source) return null;
    const player = createAudioPlayer(source);
    const rate = PLAYBACK_RATE[key];
    if (rate) {
      try {
        player.setPlaybackRate(rate);
      } catch {
        // rate is best-effort
      }
    }
    this.players[key] = player;
    return player;
  }

  private getDealPlayer(): AudioPlayer | null {
    const slot = this.dealPlayerIndex++ % 4;
    const existing = this.dealPlayers[slot];
    if (existing) return existing;

    const source = SOUND_SOURCES.dealCard;
    if (!source) return null;
    const player = createAudioPlayer(source);
    player.setPlaybackRate(PLAYBACK_RATE.dealCard);
    this.dealPlayers[slot] = player;
    return player;
  }

  play(name: SoundName) {
    if (this.isMuted || !this.isAppActive) return;
    const key = (ALIASES[name] ?? name) as keyof typeof SOUND_SOURCES;
    if (!SOUND_SOURCES[key]) return;
    this.ensureAudioMode();
    const player =
      key === "dealCard" ? this.getDealPlayer() : this.getPlayer(key);
    if (!player) return;
    try {
      player.seekTo(0);
      player.play();
    } catch {
      // Playback failures are non-fatal for a game sound effect.
    }
  }

  setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  setAppActive(active: boolean) {
    this.isAppActive = active;
    if (!active) this.stopAll();
  }

  /** Stop every currently-playing sound immediately. */
  stopAll() {
    for (const player of [
      ...Object.values(this.players),
      ...this.dealPlayers,
    ]) {
      if (player) {
        try {
          player.pause();
        } catch {
          // non-fatal
        }
      }
    }
  }
}

export const soundManager = new SoundManager();
