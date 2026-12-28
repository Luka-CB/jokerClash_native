import React from "react";
import { View, Text, StyleSheet, Pressable, Modal } from "react-native";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Svg, { Circle } from "react-native-svg";
import { RoomUser } from "@/store/roomStore";
import { GameInfo, TimerData } from "@/utils/gameTypes";
import { getPlayerAvatarSource } from "@/utils/cardImages";

interface PlayerBoxProps {
  player: RoomUser;
  position: "bottom" | "left" | "top" | "right";
  isCurrentUser: boolean;
  gameInfo: GameInfo | null;
  bid: number | string | null;
  win: number | string | null;
  roundSum: number;
  timerData: TimerData | null;
  timerProgress: number;
  emoji?: string | null;
  messagePopup?: string | null;
  isPortrait?: boolean;
}

const interpolateColor = (value: number): string => {
  const r = Math.round(255 * value);
  const g = Math.round(255 * (1 - value));
  return `rgb(${r}, ${g}, 0)`;
};

const TimerRing: React.FC<{
  containerSize: number;
  inset?: number;
  progress: number;
  color: string;
  strokeWidth?: number;
}> = ({ containerSize, inset = 0, progress, color, strokeWidth = 3 }) => {
  const normalizedProgress = Math.max(0, Math.min(1, progress));
  // The avatar image is inset inside its wrapper, so the ring is drawn at the
  // image bounds to read as the photo's own border.
  const size = containerSize - inset * 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  return (
    <View
      pointerEvents="none"
      style={[
        styles.timerRing,
        { width: size, height: size, left: inset, top: inset },
      ]}
    >
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth={strokeWidth}
        />
        <Circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * normalizedProgress}
          strokeLinecap="round"
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>
    </View>
  );
};

const PlayerBox: React.FC<PlayerBoxProps> = ({
  player,
  position,
  isCurrentUser,
  gameInfo,
  bid,
  win,
  roundSum,
  timerData,
  timerProgress,
  emoji,
  messagePopup,
  isPortrait = false,
}) => {
  const [showDetails, setShowDetails] = React.useState(false);
  const isActive = player.status === "active";
  const isCurrentTurn = timerData?.playerId === player.id;
  const secondsLeft =
    timerData && isCurrentTurn
      ? Math.max(0, Math.ceil(timerData.duration * (1 - timerProgress)))
      : null;
  const showTimer = isCurrentTurn && secondsLeft !== null && secondsLeft > 0;
  const ringColor = interpolateColor(timerProgress);

  const borderColor = player.color?.value || "#7fcfa8";
  const avatarSource = getPlayerAvatarSource(player);

  const bidWinVisible =
    gameInfo?.status === "bid" ||
    gameInfo?.status === "playing" ||
    gameInfo?.status === "finished";

  const positionContainerStyle = styles[`container_${position}`];
  const positionAvatarStyle = styles[`avatarWrapper_${position}`];
  const positionNameRowStyle = styles[`nameRow_${position}`];
  const positionBidRowStyle = styles[`bidRow_${position}`];
  const positionSumRowStyle = styles[`sumRow_${position}`];
  const isBottom = position === "bottom";
  const isRight = position === "right";

  if (isPortrait) {
    const portraitAvatar = (
      <View
        style={[
          styles.portraitAvatarWrapper,
          {
            borderColor,
            // The countdown ring replaces the border on this player's turn so
            // it can align with the wrapper bounds.
            borderWidth: isCurrentTurn ? 0 : 2,
          },
        ]}
      >
        <Image
          source={avatarSource}
          style={styles.portraitAvatar}
          contentFit="cover"
        />
        {isCurrentTurn ? (
          <TimerRing
            containerSize={42}
            progress={timerProgress}
            color={ringColor}
          />
        ) : null}
        {showTimer ? (
          <View style={[styles.timerBadge, styles.portraitTimerBadge, { backgroundColor: ringColor }]}>
            <Text style={styles.timerText}>{secondsLeft}</Text>
          </View>
        ) : null}
        {player.isBot ? (
          <View style={styles.portraitBotBadge}>
            <MaterialCommunityIcons name="robot" size={9} color="#ffffff" />
          </View>
        ) : null}
      </View>
    );

    return (
      <>
        <View style={styles.portraitContainer}>
          {messagePopup ? (
            <View style={styles.messagePopup}>
              <Text style={styles.messageText} numberOfLines={2}>
                {messagePopup}
              </Text>
            </View>
          ) : null}
          {isCurrentUser ? (
            <View style={styles.portraitCurrentUser}>
              {portraitAvatar}
              <View>
                <Text style={styles.portraitUsername} numberOfLines={1}>
                  {(player.username || "").slice(0, 10)}
                </Text>
                {bidWinVisible ? (
                  <Text style={styles.portraitBidText}>
                    {bid ?? "-"} / {win ?? "-"}
                  </Text>
                ) : null}
              </View>
            </View>
          ) : (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Show ${player.username || "player"} details`}
                onPress={() => setShowDetails(true)}
              >
                {portraitAvatar}
              </Pressable>
              {bidWinVisible ? (
                <Text style={styles.portraitBidText}>
                  {bid ?? "-"} / {win ?? "-"}
                </Text>
              ) : null}
            </>
          )}
        </View>
        <Modal
          visible={showDetails}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDetails(false)}
        >
          <Pressable
            style={styles.portraitModalOverlay}
            onPress={() => setShowDetails(false)}
          >
            <Pressable
              style={styles.portraitDetails}
              onPress={(event) => event.stopPropagation()}
            >
              <View style={styles.portraitDetailsHeader}>
                {portraitAvatar}
                <View style={styles.portraitDetailsInfo}>
                  <Text style={styles.portraitDetailsName}>
                    {player.username || "Player"}
                  </Text>
                  <Text style={styles.portraitDetailsStatus}>
                    {player.isBot ? "Bot" : isActive ? "Active" : "Away"}
                  </Text>
                </View>
              </View>
              <Text style={styles.portraitDetailsText}>
                Bid / wins: {bid ?? "-"} / {win ?? "-"}
              </Text>
              <Text style={styles.portraitDetailsText}>
                Round total: {roundSum > 0 ? `+${roundSum}` : roundSum}
              </Text>
              <Pressable
                style={styles.portraitDetailsClose}
                onPress={() => setShowDetails(false)}
              >
                <Text style={styles.portraitDetailsCloseText}>Close</Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
      </>
    );
  }

  return (
    <View style={[styles.container, positionContainerStyle]}>
      {messagePopup ? (
        <View style={styles.messagePopup}>
          <Text style={styles.messageText} numberOfLines={2}>
            {messagePopup}
          </Text>
        </View>
      ) : null}

      {isBottom ? (
        <View style={styles.bottomLayout}>
          <View style={styles.bottomLeftColumn}>
            <View
              style={[
                styles.avatarWrapper,
                positionAvatarStyle,
                {
                  borderColor,
                  borderWidth: isCurrentTurn ? 0 : 2,
                },
              ]}
            >
              {emoji ? (
                <View style={styles.emojiPopup}>
                  <Text style={styles.emojiText}>{emoji}</Text>
                </View>
              ) : null}

              <Image
                source={avatarSource}
                style={styles.avatar}
                contentFit="cover"
              />

              {isCurrentTurn ? (
                <TimerRing
                  containerSize={60}
                  progress={timerProgress}
                  color={ringColor}
                />
              ) : null}

              {showTimer ? (
                <View
                  style={[styles.timerBadge, { backgroundColor: ringColor }]}
                >
                  <Text style={styles.timerText}>{secondsLeft}</Text>
                </View>
              ) : null}

              {player.isBot ? (
                <View style={styles.botBadge}>
                  <MaterialCommunityIcons
                    name="robot"
                    size={12}
                    color="#ffffff"
                  />
                </View>
              ) : null}

              {!isActive ? (
                <View style={styles.botLabel}>
                  <Text style={styles.botLabelText}>BOT</Text>
                </View>
              ) : null}
            </View>

            <View style={[styles.nameRow, positionNameRowStyle]}>
              <Text style={styles.username} numberOfLines={1}>
                {(player.username || "").slice(0, 10)}
              </Text>
              {isCurrentUser ? <Text style={styles.you}>(you)</Text> : null}
            </View>
          </View>

          <View style={styles.bottomRightColumn}>
            {bidWinVisible ? (
              <View style={[styles.bidRow, positionBidRowStyle]}>
                <Text style={styles.bidText}>{bid ?? "-"}</Text>
                <Text style={styles.bidSlash}>/</Text>
                <Text
                  style={[
                    styles.bidText,
                    bid === win ? styles.success : styles.warning,
                  ]}
                >
                  {win ?? "-"}
                </Text>
              </View>
            ) : null}

            <View style={[styles.sumRow, positionSumRowStyle]}>
              <Text style={styles.sumLabel}>sum </Text>
              <Text
                style={[
                  styles.sumValue,
                  roundSum > 0
                    ? styles.sumPositive
                    : roundSum < 0
                      ? styles.sumNegative
                      : styles.sumNeutral,
                ]}
              >
                {roundSum > 0 ? `+${roundSum}` : roundSum}
              </Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.bottomLayout}>
          {isRight ? (
            <View style={styles.bottomRightColumn}>
              {bidWinVisible ? (
                <View style={[styles.bidRow, positionBidRowStyle]}>
                  <Text style={styles.bidText}>{bid ?? "-"}</Text>
                  <Text style={styles.bidSlash}>/</Text>
                  <Text
                    style={[
                      styles.bidText,
                      bid === win ? styles.success : styles.warning,
                    ]}
                  >
                    {win ?? "-"}
                  </Text>
                </View>
              ) : null}

              <View style={[styles.sumRow, positionSumRowStyle]}>
                <Text style={styles.sumLabel}>sum </Text>
                <Text
                  style={[
                    styles.sumValue,
                    roundSum > 0
                      ? styles.sumPositive
                      : roundSum < 0
                        ? styles.sumNegative
                        : styles.sumNeutral,
                  ]}
                >
                  {roundSum > 0 ? `+${roundSum}` : roundSum}
                </Text>
              </View>
            </View>
          ) : null}

          <View style={styles.bottomLeftColumn}>
            <View
              style={[
                styles.avatarWrapper,
                positionAvatarStyle,
                {
                  borderColor,
                  borderWidth: isCurrentTurn ? 0 : 2,
                },
              ]}
            >
              {emoji ? (
                <View style={styles.emojiPopup}>
                  <Text style={styles.emojiText}>{emoji}</Text>
                </View>
              ) : null}

              <Image
                source={avatarSource}
                style={styles.avatar}
                contentFit="cover"
              />

              {isCurrentTurn ? (
                <TimerRing
                  containerSize={60}
                  progress={timerProgress}
                  color={ringColor}
                />
              ) : null}

              {showTimer ? (
                <View
                  style={[styles.timerBadge, { backgroundColor: ringColor }]}
                >
                  <Text style={styles.timerText}>{secondsLeft}</Text>
                </View>
              ) : null}

              {player.isBot ? (
                <View style={styles.botBadge}>
                  <MaterialCommunityIcons
                    name="robot"
                    size={12}
                    color="#ffffff"
                  />
                </View>
              ) : null}

              {!isActive ? (
                <View style={styles.botLabel}>
                  <Text style={styles.botLabelText}>BOT</Text>
                </View>
              ) : null}
            </View>

            <View style={[styles.nameRow, positionNameRowStyle]}>
              <Text style={styles.username} numberOfLines={1}>
                {(player.username || "").slice(0, 10)}
              </Text>
              {isCurrentUser ? <Text style={styles.you}>(you)</Text> : null}
            </View>
          </View>

          {!isRight ? (
            <View style={styles.bottomRightColumn}>
              {bidWinVisible ? (
                <View style={[styles.bidRow, positionBidRowStyle]}>
                  <Text style={styles.bidText}>{bid ?? "-"}</Text>
                  <Text style={styles.bidSlash}>/</Text>
                  <Text
                    style={[
                      styles.bidText,
                      bid === win ? styles.success : styles.warning,
                    ]}
                  >
                    {win ?? "-"}
                  </Text>
                </View>
              ) : null}

              <View style={[styles.sumRow, positionSumRowStyle]}>
                <Text style={styles.sumLabel}>sum </Text>
                <Text
                  style={[
                    styles.sumValue,
                    roundSum > 0
                      ? styles.sumPositive
                      : roundSum < 0
                        ? styles.sumNegative
                        : styles.sumNeutral,
                  ]}
                >
                  {roundSum > 0 ? `+${roundSum}` : roundSum}
                </Text>
              </View>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    width: 96,
  },
  portraitContainer: {
    alignItems: "center",
    minWidth: 48,
  },
  timerRing: {
    position: "absolute",
    left: 0,
    top: 0,
    zIndex: 2,
  },
  portraitAvatarWrapper: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderColor: "#7fcfa8",
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0d3a26",
  },
  portraitAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  portraitTimerBadge: {
    minWidth: 17,
    width: 17,
    height: 17,
    borderRadius: 9,
    bottom: -5,
  },
  portraitBotBadge: {
    position: "absolute",
    top: -3,
    right: -3,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#0ea5e9",
    borderWidth: 1,
    borderColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
  },
  portraitBidText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "800",
    marginTop: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    overflow: "hidden",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(152, 251, 203, 0.45)",
    backgroundColor: "rgba(0, 0, 0, 0.72)",
  },
  portraitCurrentUser: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 4,
    borderRadius: 10,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  portraitUsername: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
    maxWidth: 70,
  },
  portraitModalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  portraitDetails: {
    width: "100%",
    maxWidth: 300,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#7fcfa8",
    backgroundColor: "#0d3a26",
    gap: 10,
  },
  portraitDetailsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 4,
  },
  portraitDetailsInfo: {
    flex: 1,
  },
  portraitDetailsName: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
  portraitDetailsStatus: {
    color: "#9fb3aa",
    fontSize: 12,
    marginTop: 2,
  },
  portraitDetailsText: {
    color: "#e5f4ec",
    fontSize: 14,
  },
  portraitDetailsClose: {
    alignSelf: "flex-end",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#03d163",
    marginTop: 4,
  },
  portraitDetailsCloseText: {
    color: "#06241a",
    fontWeight: "800",
  },
  container_bottom: {
    width: 170,
    alignItems: "flex-start",
    justifyContent: "flex-start",
    flexDirection: "row",
    paddingLeft: 4,
    gap: 5,
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 12,
    padding: 6,
  },

  container_top: {
    marginBottom: 12,
    justifyContent: "flex-start",
  },
  container_left: {
    alignItems: "flex-start",
  },
  container_right: {
    alignItems: "flex-end",
  },
  avatarWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderColor: "#7fcfa8",
    borderWidth: 2,
    overflow: "visible",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0d3a26",
  },
  avatarWrapper_bottom: {},
  avatarWrapper_top: {},
  avatarWrapper_left: {},
  avatarWrapper_right: {},
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
  },
  timerBadge: {
    position: "absolute",
    bottom: -6,
    alignSelf: "center",
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    zIndex: 5,
  },
  timerText: {
    color: "#06241a",
    fontSize: 12,
    fontWeight: "800",
  },
  botBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#0ea5e9",
    borderWidth: 2,
    borderColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  botLabel: {
    position: "absolute",
    bottom: -4,
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  botLabelText: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "700",
  },
  emojiPopup: {
    position: "absolute",
    top: -22,
    right: -10,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 14,
    paddingHorizontal: 6,
    paddingVertical: 2,
    zIndex: 20,
  },
  emojiText: {
    fontSize: 18,
  },
  messagePopup: {
    position: "absolute",
    bottom: "100%",
    marginBottom: 4,
    maxWidth: 140,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    zIndex: 30,
  },
  messageText: {
    color: "#111",
    fontSize: 11,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 3,
  },
  nameRow_bottom: {
    alignSelf: "flex-start",
    justifyContent: "flex-start",
  },
  nameRow_top: {},
  nameRow_left: {},
  nameRow_right: {},
  username: {
    display: "flex",
    flexDirection: "column",
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    maxWidth: 70,
  },
  you: {
    color: "#98fbcb",
    fontSize: 10,
  },
  bidRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 1,
  },
  bidRow_bottom: {
    alignSelf: "flex-start",
    justifyContent: "flex-start",
  },
  bidRow_top: {},
  bidRow_left: {},
  bidRow_right: {},
  bidText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "800",
  },
  bidSlash: {
    color: "#cbd5d0",
    fontSize: 13,
    marginHorizontal: 1,
  },
  success: {
    color: "#03d163",
  },
  warning: {
    color: "#ff9a16",
  },
  sumRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 1,
  },
  sumRow_bottom: {
    alignSelf: "flex-start",
    justifyContent: "flex-start",
  },
  bottomLayout: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  bottomLeftColumn: {
    alignItems: "flex-start",
    justifyContent: "center",
  },
  bottomRightColumn: {
    alignItems: "flex-start",
    justifyContent: "center",
  },
  sumRow_top: {},
  sumRow_left: {},
  sumRow_right: {},
  sumLabel: {
    color: "#9fb3aa",
    fontSize: 10,
  },
  sumValue: {
    fontSize: 12,
    fontWeight: "800",
  },
  sumPositive: {
    color: "#03d163",
  },
  sumNegative: {
    color: "#e41639",
  },
  sumNeutral: {
    color: "#cbd5d0",
  },
});

export default PlayerBox;
