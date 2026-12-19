import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Animated, Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Logo } from "@/components/brand";
import { Icon } from "@/components/icon";
import { Avatar, Button, IconButton, T } from "@/components/ui";
import { useChats } from "@/lib/chats";
import { timeAgo } from "@/lib/format";
import { useSession } from "@/lib/session";
import { colors, radius } from "@/theme/tokens";

const RECENT_LIMIT = 8;

export function ChatDrawer({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const { chats, active, newChat, openChat } = useChats();
  const { session } = useSession();
  const [progress] = useState(() => new Animated.Value(0));
  const panelWidth = Math.min(width * 0.84, 340);

  useEffect(() => {
    if (!visible) return;
    Animated.timing(progress, { toValue: 1, duration: reduceMotion ? 0 : 220, useNativeDriver: true }).start();
  }, [visible, progress, reduceMotion]);

  const close = (after?: () => void) => {
    Animated.timing(progress, { toValue: 0, duration: reduceMotion ? 0 : 170, useNativeDriver: true }).start(() => {
      onClose();
      after?.();
    });
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={() => close()} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, { opacity: progress }]}>
        <Pressable style={{ flex: 1 }} accessibilityLabel="Close chats" accessibilityRole="button" onPress={() => close()} />
      </Animated.View>
      <Animated.View
        accessibilityViewIsModal
        style={[
          styles.panel,
          {
            width: panelWidth,
            paddingTop: insets.top + 8,
            paddingBottom: Math.max(insets.bottom, 12),
            transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-panelWidth, 0] }) }],
          },
        ]}
      >
        <View style={styles.top}>
          <Logo height={28} />
          <IconButton icon="x" label="Close" onPress={() => close()} />
        </View>
        <View style={{ paddingHorizontal: 16, paddingTop: 10 }}>
          <Button
            compact
            icon="plus"
            label="New chat"
            onPress={() => {
              newChat();
              close(() => router.navigate("/"));
            }}
          />
        </View>

        <T variant="smallStrong" style={styles.heading} accessibilityRole="header">
          Recent chats
        </T>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 12 }}>
          {chats.length === 0 ? (
            <T variant="small" color={colors.muted} style={{ paddingHorizontal: 8 }}>
              Your conversations will be listed here.
            </T>
          ) : null}
          {chats.slice(0, RECENT_LIMIT).map((chat) => {
            const on = chat.id === active?.id;
            return (
              <Pressable
                key={chat.id}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => {
                  openChat(chat.id);
                  close(() => router.navigate("/"));
                }}
                style={({ pressed }) => [styles.item, (on || pressed) && { backgroundColor: colors.blueTint }]}
              >
                <Icon name="message-circle" size={19} color={on ? colors.blue : colors.muted} />
                <T variant={on ? "smallStrong" : "small"} numberOfLines={1} style={{ flex: 1 }}>
                  {chat.title}
                </T>
                <T variant="tiny" color={colors.muted}>
                  {timeAgo(chat.updatedAt)}
                </T>
              </Pressable>
            );
          })}
          {chats.length > 0 ? (
            <Pressable accessibilityRole="button" onPress={() => close(() => router.push("/chats"))} style={styles.viewAll}>
              <T variant="smallStrong" color={colors.blue}>
                View all chats
              </T>
              <Icon name="arrow-right" size={16} color={colors.blue} />
            </Pressable>
          ) : null}
        </ScrollView>

        {session ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Health profile"
            onPress={() => close(() => router.push("/health-profile"))}
            style={styles.user}
          >
            <Avatar name={session.user.fullName} uri={session.user.avatar} size={42} />
            <View style={{ flex: 1 }}>
              <T variant="label" numberOfLines={1}>
                {session.user.fullName}
              </T>
              <T variant="small" color={colors.muted}>
                {session.user.plan ?? "Free"} plan
              </T>
            </View>
            <Icon name="chevron-right" size={20} color={colors.faint} />
          </Pressable>
        ) : null}
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { backgroundColor: "rgba(11,31,79,0.38)" },
  panel: { position: "absolute", top: 0, bottom: 0, left: 0, backgroundColor: colors.card },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingLeft: 16, paddingRight: 8 },
  heading: { paddingHorizontal: 16, paddingTop: 22, paddingBottom: 8 },
  item: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 46, paddingHorizontal: 10, borderRadius: radius.sm },
  viewAll: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 46 },
  user: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
});
