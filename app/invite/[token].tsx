import { useEffect, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useLocalSearchParams, useRouter, Redirect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuthStore } from "@/store/authStore";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/utils/axios";
import { connectSocket, getSocket } from "@/utils/socket";

interface InviteDetails {
  token: string;
  canJoin: boolean;
  reason?: "FULL" | "IN_PROGRESS" | "CLOSED" | "EXPIRED" | "NOT_FOUND";
  room: {
    id: string;
    name: string;
    type: "classic" | "nines";
    status: "public" | "private";
    hisht: string;
    usersCount: number;
  };
}

export default function InviteScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const { user } = useAuthStore();
  const { t } = useLanguage();
  const router = useRouter();

  const [invite, setInvite] = useState<InviteDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    let active = true;

    const loadInvite = async () => {
      if (!token) {
        setError(t("invite", "invalidToken") ?? "Invalid invite link");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const { data } = await api.get(`/room-invites/${token}`);
        if (!active) return;

        const nextInvite = data?.invite as InviteDetails | undefined;
        if (!nextInvite) {
          setError(t("invite", "notFound") ?? "Invite not found or expired");
          return;
        }

        setInvite(nextInvite);

        if (!nextInvite.canJoin) {
          const reasonMsg =
            nextInvite.reason === "FULL"
              ? (t("invite", "roomFull") ?? "Room is full")
              : nextInvite.reason === "IN_PROGRESS"
                ? (t("invite", "gameStarted") ?? "Game already in progress")
                : (t("invite", "invalidToken") ?? "Invite is no longer valid");
          setError(reasonMsg);
        }
      } catch (err: any) {
        if (!active) return;
        const msg =
          err?.response?.data?.error?.message ??
          err?.response?.data?.message ??
          err?.message ??
          t("invite", "notFound") ??
          "Invite not found or expired";
        setError(msg);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadInvite();

    return () => {
      active = false;
    };
  }, [token]);

  const handleJoin = async () => {
    if (!invite || !user || joining) return;
    setJoining(true);

    try {
      let socket = getSocket();
      if (!socket) {
        socket = await connectSocket();
      }

      socket.emit(
        "joinRoomUser",
        invite.room.id,
        user._id,
        {
          id: user._id,
          username: user.originalUsername ?? user.username,
          status: "active",
          isGuest: user.isGuest,
          avatar: user.avatar,
          color: { value: "#10b981", textColor: "#ffffff" },
        },
        invite.token,
      );

      // Navigate to game room
      router.replace(`/game/${invite.room.id}` as any);
    } catch (err: any) {
      setError(err?.message ?? "Failed to join room");
      setJoining(false);
    }
  };

  if (!user) {
    return <Redirect href={"/auth" as any} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons
            name="email-outline"
            size={36}
            color="#98fbcb"
          />
        </View>

        <Text style={styles.title}>Private Room Invite</Text>

        {loading ? (
          <View style={styles.centerSection}>
            <ActivityIndicator size="large" color="#98fbcb" />
            <Text style={styles.subText}>Loading invite details...</Text>
          </View>
        ) : error ? (
          <View style={styles.centerSection}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => router.replace("/(main)" as any)}
            >
              <Text style={styles.secondaryButtonText}>Back to Lobby</Text>
            </TouchableOpacity>
          </View>
        ) : invite ? (
          <View style={styles.detailsSection}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Room Name:</Text>
              <Text style={styles.infoValue}>{invite.room.name}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Game Type:</Text>
              <Text style={styles.infoValue}>
                {invite.room.type === "nines" ? "Nines (9-9-9)" : "Classic"}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Players:</Text>
              <Text style={styles.infoValue}>{invite.room.usersCount} / 4</Text>
            </View>

            <TouchableOpacity
              style={[styles.primaryButton, joining && styles.disabledButton]}
              disabled={joining || !invite.canJoin}
              onPress={handleJoin}
            >
              {joining ? (
                <ActivityIndicator color="#030712" />
              ) : (
                <Text style={styles.primaryButtonText}>Join Room</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => router.replace("/(main)" as any)}
            >
              <Text style={styles.secondaryButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#030712",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#111827",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#1f2937",
    padding: 24,
    alignItems: "center",
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(152, 251, 203, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 20,
  },
  centerSection: {
    alignItems: "center",
    gap: 16,
    width: "100%",
  },
  subText: {
    color: "#9ca3af",
    fontSize: 14,
  },
  errorText: {
    color: "#f87171",
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },
  detailsSection: {
    width: "100%",
    gap: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#1f2937",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  infoLabel: {
    color: "#9ca3af",
    fontSize: 14,
  },
  infoValue: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600",
  },
  primaryButton: {
    backgroundColor: "#98fbcb",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  disabledButton: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: "#030712",
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryButton: {
    backgroundColor: "transparent",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#9ca3af",
    fontSize: 14,
    fontWeight: "600",
  },
});
