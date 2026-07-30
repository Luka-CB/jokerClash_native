import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Image } from "expo-image";
import { RoomUser } from "@/store/roomStore";
import { ScoreBoard } from "@/utils/gameTypes";
import { getAvatarSource } from "@/utils/cardImages";

interface FinishedModeProps {
  users: RoomUser[];
  scoreBoard?: ScoreBoard[] | null;
  onExit: () => void;
}

const medal = ["\u{1F947}", "\u{1F948}", "\u{1F949}", "4"];

const FinishedMode: React.FC<FinishedModeProps> = ({
  users,
  scoreBoard,
  onExit,
}) => {
  const [countDown, setCountDown] = useState(59);

  useEffect(() => {
    if (countDown <= 0) {
      onExit();
      return;
    }
    const timer = setTimeout(() => setCountDown((p) => p - 1), 1000);
    return () => clearTimeout(timer);
  }, [countDown, onExit]);

  const getScore = (playerId: string) =>
    scoreBoard?.find((s) => s.playerId === playerId)?.totalSum || 0;

  const ranked = [...users].sort((a, b) => getScore(b.id) - getScore(a.id));

  return (
    <View style={styles.overlay}>
      <Text style={styles.title}>Game Over</Text>
      <View style={styles.list}>
        {ranked.map((u, i) => (
          <View key={u.id} style={styles.row}>
            <Text style={styles.rank}>{medal[i] ?? i + 1}</Text>
            <Image
              source={getAvatarSource(u.avatar, u.botAvatar)}
              style={styles.avatar}
              contentFit="cover"
            />
            <Text style={styles.name} numberOfLines={1}>
              {u.username}
            </Text>
            <Text
              style={[
                styles.score,
                getScore(u.id) >= 0 ? styles.pos : styles.neg,
              ]}
            >
              {getScore(u.id) > 0 ? `+${getScore(u.id)}` : getScore(u.id)}
            </Text>
          </View>
        ))}
      </View>
      <Pressable style={styles.exitBtn} onPress={onExit}>
        <Text style={styles.exitText}>Leave ({countDown})</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(4, 22, 16, 0.96)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 200,
    padding: 20,
  },
  title: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "900",
    marginBottom: 18,
  },
  list: {
    width: "100%",
    maxWidth: 420,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 10,
    padding: 8,
    marginBottom: 8,
    gap: 10,
  },
  rank: {
    fontSize: 18,
    width: 28,
    textAlign: "center",
    color: "#fff",
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  name: {
    color: "#fff",
    fontSize: 15,
    flex: 1,
  },
  score: {
    fontSize: 16,
    fontWeight: "800",
  },
  pos: { color: "#03d163" },
  neg: { color: "#e41639" },
  exitBtn: {
    marginTop: 18,
    backgroundColor: "#e41639",
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
  },
  exitText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 15,
  },
});

export default FinishedMode;
