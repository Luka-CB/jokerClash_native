import React, { useEffect, useMemo } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useJCoinsStore } from "@/store/jCoinsStore";
import { useLanguage } from "@/context/LanguageContext";

const formatTimeLeft = (nextClaimAt: string | null, availableText: string) => {
  if (!nextClaimAt) return availableText;

  const diffMs = new Date(nextClaimAt).getTime() - Date.now();
  if (diffMs <= 0) return availableText;

  const totalMinutes = Math.ceil(diffMs / (1000 * 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0) {
    return `${hours}h:${minutes}m`;
  }

  return `${totalMinutes}m`;
};

export default function GetMoreModal() {
  const {
    isGetMoreModalOpen,
    toggleGetMoreModal,
    hasWarning,
    dailyClaim,
    dailyClaimStatus,
    jCoins,
    fetchDailyClaimStatus,
    claimDailyFreeJCoins,
  } = useJCoinsStore();
  const { t } = useLanguage();

  useEffect(() => {
    if (isGetMoreModalOpen) {
      fetchDailyClaimStatus();
    }
  }, [isGetMoreModalOpen, fetchDailyClaimStatus]);

  const timeLeft = useMemo(
    () =>
      formatTimeLeft(
        dailyClaim?.nextClaimAt ?? null,
        t("getMore", "availableNow"),
      ),
    [dailyClaim?.nextClaimAt, t],
  );

  const handleClaim = async () => {
    await claimDailyFreeJCoins();
  };

  return (
    <Modal
      visible={isGetMoreModalOpen}
      transparent
      animationType="fade"
      onRequestClose={() => toggleGetMoreModal()}
    >
      <Pressable style={styles.bg} onPress={() => toggleGetMoreModal()}>
        <Pressable style={styles.modal} onPress={(e) => e.stopPropagation()}>
          {hasWarning ? (
            <View style={styles.warning}>
              <MaterialCommunityIcons
                name="information-outline"
                size={16}
                color="#fbbf24"
              />
              <Text style={styles.warningText}>{t("getMore", "warning")}</Text>
            </View>
          ) : null}

          <Text style={styles.title}>{t("getMore", "title")}</Text>
          <Text style={styles.subtitle}>{t("getMore", "subtitle")}</Text>

          <View style={styles.reward}>
            <View style={styles.rewardInfo}>
              <Text style={styles.rewardLabel}>
                {t("getMore", "rewardLabel")}
              </Text>

              <View style={styles.amountRow}>
                <Text style={styles.amountText}>
                  {t("getMore", "rewardAmount", {
                    amount: dailyClaim?.amount ?? 250,
                  })}
                </Text>
                <MaterialCommunityIcons name="cash" size={22} color="#fbbf24" />
              </View>

              {jCoins && jCoins.raw >= 100 ? (
                <Text style={styles.hint}>{t("getMore", "onlyBelow100")}</Text>
              ) : dailyClaim?.canClaim ? (
                <Text style={styles.hint}>{t("getMore", "readyNow")}</Text>
              ) : (
                <Text style={styles.hint}>
                  {t("getMore", "nextClaim", { time: timeLeft })}
                </Text>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.claimBtn,
                (dailyClaimStatus === "loading" || !dailyClaim?.canClaim) &&
                  styles.claimBtnDisabled,
              ]}
              onPress={handleClaim}
              disabled={dailyClaimStatus === "loading" || !dailyClaim?.canClaim}
            >
              {dailyClaimStatus === "loading" ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <>
                  <Text style={styles.claimBtnText}>
                    {t("getMore", "claimNow")}
                  </Text>
                  <MaterialCommunityIcons
                    name="gift-outline"
                    size={18}
                    color="#ffffff"
                  />
                </>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => toggleGetMoreModal()}
          >
            <MaterialCommunityIcons
              name="close-circle"
              size={28}
              color="#6b7280"
            />
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    alignItems: "center",
    justifyContent: "center",
  },
  modal: {
    width: "86%",
    maxWidth: 360,
    backgroundColor: "#1f2937",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#374151",
    padding: 20,
    alignItems: "center",
  },
  warning: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(251,191,36,0.1)",
    borderWidth: 1,
    borderColor: "rgba(251,191,36,0.3)",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 12,
  },
  warningText: {
    color: "#fbbf24",
    fontSize: 12,
    fontWeight: "600",
  },
  title: {
    color: "#f9fafb",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 4,
  },
  subtitle: {
    color: "#9ca3af",
    fontSize: 13,
    marginBottom: 16,
    textAlign: "center",
  },
  reward: {
    width: "100%",
    backgroundColor: "#111827",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#374151",
    padding: 14,
    gap: 12,
  },
  rewardInfo: {
    gap: 4,
  },
  rewardLabel: {
    color: "#e5e7eb",
    fontSize: 13,
    fontWeight: "700",
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  amountText: {
    color: "#fbbf24",
    fontSize: 20,
    fontWeight: "800",
  },
  hint: {
    color: "#9ca3af",
    fontSize: 12,
  },
  claimBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#7fcfa8",
    borderRadius: 10,
    paddingVertical: 12,
  },
  claimBtnDisabled: {
    opacity: 0.5,
  },
  claimBtnText: {
    color: "#111827",
    fontSize: 14,
    fontWeight: "800",
  },
  closeBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    padding: 4,
  },
});
