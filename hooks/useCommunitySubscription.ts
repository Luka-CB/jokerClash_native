import {
  DISMISS_TTL,
  CONFIRMED_TTL,
  REQUEST_TTL,
  useCommunityStore,
} from "@/store/communityStore";
import { useEffect, useState } from "react";
import { AppState } from "react-native";

export function useCommunitySubscription() {
  const confirmedAt = useCommunityStore((s) => s.confirmedAt);
  const requestedAt = useCommunityStore((s) => s.requestedAt);
  const dismissedAt = useCommunityStore((s) => s.dismissedAt);
  const hydrated = useCommunityStore((s) => s.hydrated);

  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 15000);

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        setNow(Date.now());
      }
    });

    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, []);

  const confirmed = confirmedAt > 0 && now - confirmedAt < CONFIRMED_TTL;
  const requested = !confirmed && requestedAt > 0 && now - requestedAt < REQUEST_TTL;

  const dismissed = dismissedAt > 0 && now - dismissedAt < DISMISS_TTL;

  return {
    ready: hydrated,
    requested,
    confirmed,
    dismissed,
    showBanner: hydrated && !confirmed && !requested && !dismissed,
  };
}
