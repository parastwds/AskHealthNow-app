import { Stack } from "expo-router";

export const unstable_settings = { anchor: "welcome" };

export default function AuthLayout() {
  return (
    // On iOS the native stack owns the status bar; all auth screens are white,
    // so use dark status bar text.
    <Stack screenOptions={{ headerShown: false, statusBarStyle: "dark" }}>
      <Stack.Screen name="welcome" />
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="sign-up" />
    </Stack>
  );
}
