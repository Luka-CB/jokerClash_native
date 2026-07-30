const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// socket.io-client's package exports default to the ESM build, but Metro
// can't resolve the bare `.js` extension imports within it. Add "require"
// to the condition names so Metro selects the CJS branch instead.
config.resolver.unstable_conditionNames = ["require", "default", "browser"];

module.exports = withNativewind(config);
