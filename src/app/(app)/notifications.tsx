import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card, EmptyState, IconTile, Loading, ScreenHeader, T } from "@/components/ui";
import { useCare } from "@/lib/care";
import { timeAgo } from "@/lib/format";
import { colors, gutter } from "@/theme/tokens";

export default function Notifications() {
  const { notifications, isLoading, lastSeen, markSeen, refresh } = useCare();
  // Keep the previous "last seen" so new items stay marked while this is open.
  const [seenBefore] = useState(lastSeen);

  useFocusEffect(
    useCallback(() => {
      refresh().then(markSeen);
      // markSeen only writes the current time; re-running on its identity would loop.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [refresh])
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.card }} edges={["top"]}>
      <ScreenHeader title="Notifications" />
      <ScrollView style={{ backgroundColor: colors.canvas }} contentContainerStyle={styles.page}>
        {isLoading ? (
          <Loading label="Loading notifications" />
        ) : notifications.length === 0 ? (
          <EmptyState icon="bell" title="Nothing new" body="Updates about your visits and prescriptions will appear here." />
        ) : (
          <Card>
            {notifications.map((n, i) => (
              <Pressable
                key={n.id}
                accessibilityRole="button"
                onPress={() => router.push(n.href)}
                style={({ pressed }) => [
                  styles.item,
                  i < notifications.length - 1 && styles.divider,
                  pressed && { backgroundColor: colors.canvas },
                ]}
              >
                <IconTile icon={n.icon} tone={n.tone} size={42} />
                <View style={{ flex: 1, gap: 2 }}>
                  <T variant="label">{n.title}</T>
                  <T variant="small" color={colors.muted}>
                    {n.body}
                  </T>
                  <T variant="tiny" color={colors.muted}>
                    {timeAgo(n.at)}
                  </T>
                </View>
                {n.at > seenBefore ? <View style={styles.dot} accessibilityLabel="New" /> : null}
              </Pressable>
            ))}
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { padding: gutter, paddingBottom: 40, flexGrow: 1 },
  item: { flexDirection: "row", gap: 12, padding: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.line },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.blue, marginTop: 7 },
});
