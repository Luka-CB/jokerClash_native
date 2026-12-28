import { Platform } from "react-native";
import * as Haptics from "expo-haptics";

// Thin wrapper over expo-haptics. On Android we use the system haptic
// constants (no VIBRATE permission required); on iOS we use the Taptic Engine
// generators. Web is a no-op — vibration is a native-app affordance here.

let enabled = true;

const dispatch = (
  androidType: Haptics.AndroidHaptics,
  iosAction: () => Promise<void>,
) => {
  if (!enabled) return;
  if (Platform.OS === "android") {
    Haptics.performAndroidHapticsAsync(androidType).catch(() => {});
  } else if (Platform.OS === "ios") {
    iosAction().catch(() => {});
  }
};

export const haptics = {
  /** A card has been picked up / drag has started. */
  grab() {
    dispatch(Haptics.AndroidHaptics.Drag_Start, () =>
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
    );
  },

  /** Selection changed (card toggled, option highlighted). */
  select() {
    dispatch(Haptics.AndroidHaptics.Segment_Tick, () => Haptics.selectionAsync());
  },

  /** A committed action: bid or trump chosen. */
  play() {
    dispatch(Haptics.AndroidHaptics.Confirm, () =>
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
    );
  },

  /** A card has landed on the table — a brief, light tap. */
  cardLanded() {
    dispatch(Haptics.AndroidHaptics.Gesture_End, () =>
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
    );
  },

  /** A joker was played — noticeably stronger than a regular card. */
  joker() {
    dispatch(Haptics.AndroidHaptics.Long_Press, () =>
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy),
    );
  },

  /** Rejected action: tried to play an illegal card. */
  reject() {
    dispatch(Haptics.AndroidHaptics.Reject, () =>
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
    );
  },

  /** Positive outcome: won the trick / round. */
  win() {
    dispatch(Haptics.AndroidHaptics.Confirm, () =>
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
    );
  },

  /** It just became the local player's turn. */
  turn() {
    dispatch(Haptics.AndroidHaptics.Context_Click, () =>
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
    );
  },

  setEnabled(value: boolean) {
    enabled = value;
  },

  isEnabled() {
    return enabled;
  },
};
