import type { ConfigContext, ExpoConfig } from "expo/config";

export default ({ config }: ConfigContext): ExpoConfig => {
  const isDevelopment = process.env.APP_VARIANT === "development";
  const baseName = config.name ?? "Joker Clash";
  const basePackage = config.android?.package ?? "com.luka_cb.joker_native";

  return {
    ...config,
    name: isDevelopment ? `${baseName} Dev` : baseName,
    slug: config.slug ?? "joker_native",
    android: {
      ...config.android,
      package: isDevelopment ? `${basePackage}.dev` : basePackage,
    },
  };
};
