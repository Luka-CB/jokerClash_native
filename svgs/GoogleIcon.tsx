import { View, Text } from "react-native";

interface Props {
  width?: number;
  height?: number;
}

export default function GoogleIcon({ width = 20, height = 20 }: Props) {
  return (
    <View
      style={{
        width,
        height,
        borderRadius: width / 2,
        backgroundColor: "#ffffff",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{ fontSize: width * 0.7, fontWeight: "bold", color: "#4285F4" }}
      >
        G
      </Text>
    </View>
  );
}
