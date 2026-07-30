import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  ScrollView,
} from "react-native";
import { RoomUser } from "@/store/roomStore";
import { GameInfo, ScoreBoard, Round } from "@/utils/gameTypes";

interface ScoreBoardModalProps {
  visible: boolean;
  onClose: () => void;
  gameInfo: GameInfo | null;
  roomUsers: RoomUser[];
  hisht?: string;
}

const normalizeScore = (value: number, precision = 2) => {
  const factor = 10 ** precision;
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
};

// ─── Merge live handBids/handWins/handPoints into the scoreBoard structure ──

const enrichRounds = (
  sb: ScoreBoard,
  handBids: GameInfo["handBids"],
  handWins: GameInfo["handWins"],
  handPoints: GameInfo["handPoints"],
): ScoreBoard => {
  const pid = sb.playerId;
  const findBid = (handNumber: number) =>
    handBids
      ?.find((b) => b.playerId === pid)
      ?.bids.find((b) => b.handNumber === handNumber)?.bid ?? null;
  const findWin = (handNumber: number) =>
    handWins
      ?.find((w) => w.playerId === pid)
      ?.wins.find((w) => w.handNumber === handNumber)?.win ?? null;
  const findPoint = (handNumber: number) =>
    handPoints
      ?.find((p) => p.playerId === pid)
      ?.points.find((p) => p.handNumber === handNumber)?.point;

  const enrich = (rounds: Round[]) =>
    rounds.map((r) => {
      const liveBid = findBid(r.handNumber);
      const liveWin = findWin(r.handNumber);
      const livePoint = findPoint(r.handNumber);
      return {
        ...r,
        bid: liveBid ?? r.bid,
        win: liveWin ?? r.win,
        points:
          livePoint !== undefined
            ? {
                value: livePoint,
                isCut: r.points?.isCut ?? false,
                isBonus: r.points?.isBonus ?? false,
              }
            : r.points,
      };
    });

  return {
    ...sb,
    roundOne: enrich(sb.roundOne || []),
    roundTwo: enrich(sb.roundTwo || []),
    roundThree: enrich(sb.roundThree || []),
    roundFour: enrich(sb.roundFour || []),
  };
};

// ─── Single hand cell ───────────────────────────────────────────────────────

const RoundCell: React.FC<{ round: Round; hisht: string }> = ({
  round,
  hisht,
}) => {
  const pointValue = round.points?.value ?? 0;
  const bidValue = round.bid ?? "-";
  const winValue = round.win ?? "-";

  // Determine result color based on bid vs win
  // 0 is a valid bid, so we use null (unset) vs number checks.
  const bid = round.bid;
  const win = round.win;
  let resultColor: string | null = null;
  if (bid !== null && win !== null) {
    if (bid === win) {
      resultColor = "#03d163"; // green — bid met exactly (0=0 or N=N)
    } else if (bid > 0 && win === 0) {
      resultColor = "#e41639"; // red — bid > 0 but won nothing
    } else {
      resultColor = "#ff9a16"; // orange — anything else (bid 0 & won >0, or partial)
    }
  }

  return (
    <View style={styles.roundCell}>
      <Text style={styles.gameHandText}>{round.gameHand}.</Text>
      <View style={styles.bidWinRow}>
        <Text style={styles.bidText}>{bidValue}</Text>
        <Text style={styles.slashText}>/</Text>
        <Text style={[styles.winText, resultColor && { color: resultColor }]}>
          {winValue}
        </Text>
      </View>
      {pointValue > 0 ? (
        round.points.isBonus ? (
          <View style={styles.bonusRow}>
            <Text
              style={[styles.pointValue, resultColor && { color: resultColor }]}
            >
              {pointValue}
            </Text>
            <Text style={styles.bonusTimes}>x</Text>
            <Text style={styles.bonusTwo}>2</Text>
          </View>
        ) : round.points.isCut ? (
          <Text style={styles.cutText}>{pointValue}</Text>
        ) : (
          <Text
            style={[styles.pointValue, resultColor && { color: resultColor }]}
          >
            {pointValue}
          </Text>
        )
      ) : pointValue < 0 ? (
        <View style={styles.hishtRow}>
          <View style={styles.hishtLines}>
            <View style={styles.hishtLine} />
            <View style={styles.hishtLine} />
            <View style={styles.hishtLine} />
          </View>
          <Text style={styles.hishtLabel}>-{hisht}</Text>
        </View>
      ) : (
        <Text style={styles.pointValue}>-</Text>
      )}
    </View>
  );
};

// ─── Group of hands in one round ────────────────────────────────────────────

const RoundGroup: React.FC<{
  rounds: Round[];
  roundSum: number;
  hisht: string;
}> = ({ rounds, roundSum, hisht }) => (
  <View style={styles.roundGroup}>
    {rounds.map((r, i) => (
      <RoundCell key={r.id ?? `r-${i}`} round={r} hisht={hisht} />
    ))}
    <View style={styles.roundSumRow}>
      <Text style={styles.roundSumValue}>
        {normalizeScore(roundSum) || "-"}
      </Text>
    </View>
  </View>
);

// ─── Main modal ─────────────────────────────────────────────────────────────

const roundKeys: {
  roundsKey: "roundOne" | "roundTwo" | "roundThree" | "roundFour";
  sumKey: "roundSumOne" | "roundSumTwo" | "roundSumThree" | "roundSumFour";
}[] = [
  { roundsKey: "roundOne", sumKey: "roundSumOne" },
  { roundsKey: "roundTwo", sumKey: "roundSumTwo" },
  { roundsKey: "roundThree", sumKey: "roundSumThree" },
  { roundsKey: "roundFour", sumKey: "roundSumFour" },
];

const ScoreBoardModal: React.FC<ScoreBoardModalProps> = ({
  visible,
  onClose,
  gameInfo,
  roomUsers,
  hisht = "50",
}) => {
  const getUsername = (playerId: string) =>
    roomUsers.find((u) => u.id === playerId)?.username || "Player";

  // Enrich scoreBoard with live hand-level data so bids/wins/points show
  // immediately even before scoreBoard is bulk-updated at round end.
  const enriched = useMemo(() => {
    if (!gameInfo?.scoreBoard) return null;
    return gameInfo.scoreBoard.map((sb) =>
      enrichRounds(
        sb,
        gameInfo.handBids,
        gameInfo.handWins,
        gameInfo.handPoints,
      ),
    );
  }, [
    gameInfo?.scoreBoard,
    gameInfo?.handBids,
    gameInfo?.handWins,
    gameInfo?.handPoints,
  ]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        {/* Transparent pressable behind the modal to close on overlay tap */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>Scoreboard</Text>
            {hisht ? <Text style={styles.hisht}>hisht: {hisht}</Text> : null}
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>{"\u2715"}</Text>
            </Pressable>
          </View>

          <ScrollView
            style={styles.scrollWrap}
            showsVerticalScrollIndicator={true}
            nestedScrollEnabled
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={true}
              nestedScrollEnabled
            >
              <View style={styles.board}>
                {(enriched || []).map((sb, pi) => (
                  <View key={sb.playerId || pi} style={styles.playerColumn}>
                    {/* Player name */}
                    <View style={styles.playerNameSection}>
                      <Text style={styles.playerName} numberOfLines={1}>
                        {getUsername(sb.playerId).slice(0, 10)}
                      </Text>
                    </View>

                    {/* Round groups */}
                    {roundKeys.map((rk) => (
                      <RoundGroup
                        key={rk.roundsKey}
                        rounds={sb[rk.roundsKey] || []}
                        roundSum={sb[rk.sumKey] || 0}
                        hisht={hisht}
                      />
                    ))}

                    {/* Total */}
                    <View style={styles.totalSection}>
                      <Text style={styles.totalValue}>
                        {normalizeScore(sb.totalSum || 0) || "-"}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  modal: {
    backgroundColor: "#0d3a26",
    borderColor: "#7fcfa8",
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    maxWidth: "95%",
    maxHeight: "90%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 10,
  },
  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
  hisht: {
    color: "#98fbcb",
    fontSize: 12,
  },
  closeBtn: {
    marginLeft: "auto",
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#e41639",
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
  board: {
    flexDirection: "row",
    gap: 8,
    paddingBottom: 8,
  },
  playerColumn: {
    width: 130,
    flexShrink: 0,
    backgroundColor: "rgba(6,36,26,0.6)",
    borderRadius: 10,
    overflow: "hidden",
  },
  playerNameSection: {
    backgroundColor: "rgba(152,251,203,0.15)",
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#7fcfa833",
  },
  playerName: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 13,
    textTransform: "uppercase",
  },
  roundGroup: {
    borderBottomWidth: 1,
    borderBottomColor: "#7fcfa822",
    paddingVertical: 4,
  },
  roundCell: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 2,
    gap: 4,
  },
  gameHandText: {
    color: "#9fb3aa",
    fontSize: 10,
    fontWeight: "600",
    minWidth: 16,
  },
  bidWinRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 1,
  },
  bidText: {
    color: "#cbd5d0",
    fontSize: 11,
    fontWeight: "700",
    minWidth: 14,
    textAlign: "center",
  },
  slashText: {
    color: "#6b7f76",
    fontSize: 10,
  },
  winText: {
    color: "#cbd5d0",
    fontSize: 11,
    fontWeight: "700",
    minWidth: 14,
    textAlign: "center",
  },
  wonText: {
    color: "#03d163",
  },
  pointValue: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
    marginLeft: "auto",
  },
  cutText: {
    color: "#e41639",
    fontSize: 11,
    fontWeight: "700",
    marginLeft: "auto",
  },
  bonusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: "auto",
    gap: 1,
  },
  bonusTimes: {
    color: "#9fb3aa",
    fontSize: 9,
  },
  bonusTwo: {
    color: "#98fbcb",
    fontSize: 11,
    fontWeight: "800",
  },
  hishtRow: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: "auto",
    gap: 3,
  },
  hishtLines: {
    width: 10,
    gap: 1,
  },
  hishtLine: {
    height: 2,
    backgroundColor: "#e41639",
    borderRadius: 1,
  },
  hishtLabel: {
    color: "#e41639",
    fontSize: 10,
    fontWeight: "700",
  },
  roundSumRow: {
    alignItems: "center",
    paddingVertical: 3,
    backgroundColor: "rgba(152,251,203,0.08)",
    marginTop: 2,
  },
  roundSumValue: {
    color: "#98fbcb",
    fontSize: 11,
    fontWeight: "800",
  },
  totalSection: {
    alignItems: "center",
    paddingVertical: 8,
    backgroundColor: "rgba(152,251,203,0.12)",
  },
  totalValue: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "800",
  },
  scrollWrap: {
    maxHeight: 360,
  },
});

export default ScoreBoardModal;
