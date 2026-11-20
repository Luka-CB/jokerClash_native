import { useWindowDimensions } from "react-native";

/**
 * React Native equivalent of the web client's useWindowSize hook.
 * Returns the current window dimensions.
 */
export default function useWindowSize() {
  const { width, height } = useWindowDimensions();
  return { width, height };
}
