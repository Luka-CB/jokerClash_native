import axios from "axios";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import * as Network from "expo-network";

const LOCAL_LAN_IPS = ["192.168.100.5", "192.168.1.1", "192.168.176.1"];

const DEFAULT_HOSTS = [
  "http://10.0.2.2:5000",
  "http://127.0.0.1:5000",
  "http://localhost:5000",
];

const getDefaultBaseUrl = (): string => {
  if (Platform.OS === "android") return DEFAULT_HOSTS[0];
  if (Platform.OS === "ios") return DEFAULT_HOSTS[1];
  return DEFAULT_HOSTS[1];
};

const getExpoHostCandidates = (): string[] => {
  const candidates: string[] = [];
  const expoHost =
    (Constants.expoConfig as any)?.hostUri ||
    (Constants as any)?.manifest?.debuggerHost ||
    (Constants as any)?.manifest2?.extra?.expoGo?.debuggerHost;

  if (expoHost) {
    const host = expoHost.split(":")[0];
    if (host && host !== "localhost" && host !== "127.0.0.1") {
      candidates.push(`http://${host}:5000`);
    }
  }

  return candidates;
};

const buildCandidateUrls = async (): Promise<string[]> => {
  const candidates = new Set<string>();
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

  if (envUrl) candidates.add(envUrl.replace(/\/+$/, ""));

  getExpoHostCandidates().forEach((host) => candidates.add(host));

  try {
    const ip = await Network.getIpAddressAsync();
    if (ip && ip !== "127.0.0.1" && ip !== "0.0.0.0") {
      candidates.add(`http://${ip}:5000`);
    }
  } catch (error) {
    console.warn("Could not resolve local IP:", error);
  }

  try {
    const networkState = await Network.getNetworkStateAsync();
    const ipv4 = (networkState as any)?.details?.ipAddress;
    if (ipv4 && ipv4 !== "127.0.0.1" && ipv4 !== "0.0.0.0") {
      candidates.add(`http://${ipv4}:5000`);
    }
  } catch (error) {
    console.warn("Could not resolve network state:", error);
  }

  LOCAL_LAN_IPS.forEach((ip) => candidates.add(`http://${ip}:5000`));
  DEFAULT_HOSTS.forEach((host) => candidates.add(host));

  return Array.from(candidates);
};

const probeApiBaseUrl = async (): Promise<string> => {
  const explicitEnvUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (explicitEnvUrl) {
    return explicitEnvUrl.replace(/\/+$/, "");
  }

  const candidates = await buildCandidateUrls();

  for (const candidate of candidates) {
    try {
      const response = await axios.get(`${candidate}/health`, {
        timeout: 1500,
      });

      if (response?.status === 200 && response?.data?.status === "ok") {
        return candidate;
      }
    } catch {
      // Try the next candidate.
    }
  }

  return getDefaultBaseUrl();
};

let baseUrlPromise: Promise<void> | null = null;

const apiClient = axios.create({
  baseURL: `${getDefaultBaseUrl()}/api`,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

const ensureBaseUrlReady = async () => {
  if (!baseUrlPromise) {
    baseUrlPromise = (async () => {
      const resolved = await probeApiBaseUrl();
      apiClient.defaults.baseURL = `${resolved.replace(/\/+$/, "")}/api`;
      console.log(`API base URL resolved to ${apiClient.defaults.baseURL}`);
    })();
  }

  await baseUrlPromise;
};

void ensureBaseUrlReady();

export const getResolvedApiOrigin = async (): Promise<string> => {
  await ensureBaseUrlReady();
  const base = apiClient.defaults.baseURL || `${getDefaultBaseUrl()}/api`;
  return base.replace(/\/api\/?$/, "");
};

// Inject the session cookie on every request
apiClient.interceptors.request.use(async (config) => {
  await ensureBaseUrlReady();

  const sid = await SecureStore.getItemAsync("sid");
  if (sid) {
    config.headers["Cookie"] = `sid=${sid}`;
    console.log("→ Sending request with session ID");
  } else {
    console.log("→ No session ID found in SecureStore");
  }
  return config;
});

// Capture and persist the session cookie from auth responses (fallback)
// Primary method is now via response body in authStore
apiClient.interceptors.response.use(
  async (response) => {
    // Try to extract session ID from set-cookie header as fallback
    const setCookie =
      response.headers["set-cookie"] ||
      response.headers["Set-Cookie"] ||
      response.headers.setCookie;

    if (setCookie) {
      const cookieStr = Array.isArray(setCookie) ? setCookie[0] : setCookie;
      const match = cookieStr.match(/sid=([^;]+)/);
      if (match?.[1]) {
        await SecureStore.setItemAsync("sid", match[1]);
        console.log("✓ Session ID saved from set-cookie header (fallback)");
      }
    }
    return response;
  },
  (error) => {
    const status = error?.response?.status as number | undefined;
    const requestUrl = String(error?.config?.url || "");
    const isSessionProbe = requestUrl.includes("/users/session-user");
    const isVerifyEmailResend = requestUrl.includes(
      "/emails/send-email/verify-email",
    );

    // Session checks are allowed to return 401 when no sid is present.
    if (status === 401 && isSessionProbe) {
      return Promise.reject(error);
    }

    // Verification resend can race session creation on some backends.
    if (status === 401 && isVerifyEmailResend) {
      return Promise.reject(error);
    }

    console.error("API Error:", error.message);
    return Promise.reject(error);
  },
);

export default apiClient;
