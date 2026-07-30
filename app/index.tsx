import { Redirect } from "expo-router";
import { useAuthStore } from "@/store/authStore";

// Root index — picks the landing route after hydration (handled in _layout.tsx).
export default function Index() {
  const user = useAuthStore((s) => s.user);
  return <Redirect href={(user ? "/(main)/" : "/auth") as any} />;
}
