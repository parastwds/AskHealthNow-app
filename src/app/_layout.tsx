import { Figtree_400Regular, Figtree_500Medium, Figtree_600SemiBold, Figtree_700Bold } from "@expo-google-fonts/figtree";
import { useFonts } from "expo-font";
import { SplashScreen, Stack } from "expo-router";

import { SessionProvider, useSession } from "@/lib/session";
import { fonts } from "@/theme/tokens";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    [fonts.regular]: Figtree_400Regular,
    [fonts.medium]: Figtree_500Medium,
    [fonts.semibold]: Figtree_600SemiBold,
    [fonts.bold]: Figtree_700Bold,
  });

  return (
    <SessionProvider>
      <RootNavigator ready={fontsLoaded || !!fontError} />
    </SessionProvider>
  );
}

function RootNavigator({ ready }: { ready: boolean }) {
  const { session, isLoading } = useSession();

  // Keep the splash screen up until fonts and the saved session are ready.
  if (!ready || isLoading) return null;
  SplashScreen.hide();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}
