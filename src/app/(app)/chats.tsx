import { router } from "expo-router";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Icon } from "@/components/icon";
import { Button, Card, EmptyState, IconButton, ScreenHeader, T } from "@/components/ui";
import { useChats } from "@/lib/chats";
import { timeAgo } from "@/lib/format";
import { colors, gutter } from "@/theme/tokens";

export default function Chats() {
  const { chats, openChat, newChat, deleteChat } = useChats();

  const start = () => {
    newChat();
    router.dismissTo("/");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.card }} edges={["top"]}>
      <ScreenHeader title="Chats" right={chats.length > 0 ? <Button compact tone="secondary" icon="plus" label="New" onPress={start} /> : null} />
      <ScrollView style={{ backgroundColor: colors.canvas }} contentContainerStyle={styles.page}>
        {chats.length === 0 ? (
          <EmptyState
            icon="message-circle"
            title="No chats yet"
            body="Conversations with the assistant are saved on this phone."
            action={{ label: "Start a chat", onPress: start }}
          />
        ) : (
          <>
            <Card>
              {chats.map((chat, i) => (
                <View key={chat.id} style={[styles.item, i < chats.length - 1 && styles.divider]}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      openChat(chat.id);
                      router.dismissTo("/");
                    }}
                    style={styles.open}
                  >
                    <Icon name="message-circle" size={20} color={colors.blue} />
                    <View style={{ flex: 1 }}>
                      <T variant="label" numberOfLines={1}>
                        {chat.title}
                      </T>
                      <T variant="small" color={colors.muted}>
                        {timeAgo(chat.updatedAt)}
                      </T>
                    </View>
                  </Pressable>
                  <IconButton
                    icon="trash-2"
                    label={`Delete ${chat.title}`}
                    color={colors.muted}
                    onPress={() =>
                      Alert.alert("Delete this chat?", "It can’t be recovered.", [
                        { text: "Keep", style: "cancel" },
                        { text: "Delete", style: "destructive", onPress: () => deleteChat(chat.id) },
                      ])
                    }
                  />
                </View>
              ))}
            </Card>
            <T variant="small" color={colors.muted} style={{ textAlign: "center" }}>
              Chats are saved only on this phone.
            </T>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { padding: gutter, gap: 14, paddingBottom: 40, flexGrow: 1 },
  item: { flexDirection: "row", alignItems: "center", paddingRight: 6 },
  open: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.line },
});
