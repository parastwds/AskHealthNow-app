import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Logo } from "@/components/brand";
import { ChatDrawer } from "@/components/chat-drawer";
import { IconButton } from "@/components/ui";
import { useCare } from "@/lib/care";
import { colors } from "@/theme/tokens";

// Shared top bar for the five tabs: chats on the left, logo, notifications.
export function AppHeader() {
  const insets = useSafeAreaInsets();
  const { unread } = useCare();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <View style={[styles.bar, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <IconButton icon="menu" label="Open chats" onPress={() => setDrawerOpen(true)} />
        <Logo height={29} />
        <IconButton icon="bell" label="Notifications" badge={unread} onPress={() => router.push("/notifications")} />
      </View>
      <ChatDrawer visible={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.line },
  row: { height: 52, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8 },
});
