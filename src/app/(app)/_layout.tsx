import { Stack } from "expo-router";

import { CareProvider } from "@/lib/care";
import { CatalogueProvider } from "@/lib/catalogue";
import { ChatProvider } from "@/lib/chats";
import { useSession } from "@/lib/session";
import { colors } from "@/theme/tokens";

export const unstable_settings = { anchor: "(tabs)" };

export default function AppLayout() {
  const { session } = useSession();
  if (!session) return null;
  const { user, token } = session;

  // Keyed by user so one account's chats and visits never show for another.
  return (
    <CareProvider key={user._id} userId={user._id} role={user.role} token={token}>
      <CatalogueProvider token={token}>
        <ChatProvider userId={user._id}>
          <Stack
            screenOptions={{ headerShown: false, statusBarStyle: "dark", contentStyle: { backgroundColor: colors.canvas } }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="doctor/[id]" />
            <Stack.Screen name="lab/[id]" />
            <Stack.Screen name="medicines" />
            <Stack.Screen name="medicine-list" />
            <Stack.Screen name="chats" />
            <Stack.Screen name="notifications" />
            <Stack.Screen name="visits" />
            <Stack.Screen name="prescriptions" />
            <Stack.Screen name="health-profile" />
            <Stack.Screen name="ambulance" />
          </Stack>
        </ChatProvider>
      </CatalogueProvider>
    </CareProvider>
  );
}
