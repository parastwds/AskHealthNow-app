import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Icon, toIconName } from "@/components/icon";
import { Banner, Button, Card, EmptyState, IconTile, Loading, ScreenHeader, T } from "@/components/ui";
import { useCatalogue } from "@/lib/catalogue";
import { useChats } from "@/lib/chats";
import { rupees } from "@/lib/format";
import { colors, gutter } from "@/theme/tokens";

export default function LabPackageScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { newChat, setDraft } = useChats();
  const { labPackages, error, refresh } = useCatalogue();
  const item = labPackages?.find((p) => p.id === id);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.card }} edges={["top"]}>
      <ScreenHeader title={item?.name ?? "Lab package"} />
      {!labPackages ? (
        error ? (
          <EmptyState icon="circle-alert" title="Couldn’t load this package" body={error} action={{ label: "Try again", onPress: refresh }} />
        ) : (
          <Loading label="Loading package" />
        )
      ) : !item ? (
        <EmptyState icon="flask-conical" title="Package not found" body="It may have been removed from the list." />
      ) : (
        <>
          <ScrollView style={{ backgroundColor: colors.canvas }} contentContainerStyle={styles.page}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
              <IconTile icon={toIconName(item.icon, "flask-conical")} tone="green" size={64} />
              <View style={{ flex: 1 }}>
                <T variant="title">{rupees(item.price)}</T>
                <T variant="small" color={colors.muted}>
                  {item.tests} tests, report in {item.reportIn}
                </T>
              </View>
            </View>
            <T>{item.about}</T>
            <Card>
              <T variant="label" accessibilityRole="header" style={{ padding: 16, paddingBottom: 6 }}>
                What’s included
              </T>
              {item.includes.map((test) => (
                <View key={test} style={styles.test}>
                  <Icon name="check" size={18} color={colors.greenDeep} strokeWidth={2.5} />
                  <T style={{ flex: 1 }}>{test}</T>
                </View>
              ))}
              <View style={{ height: 10 }} />
            </Card>
            <Banner tone="info" message="Booking a lab from the app isn’t available yet. Prices are a guide and vary by lab." />
          </ScrollView>
          <SafeAreaView edges={["bottom"]} style={styles.footer}>
            <Button
              icon="message-circle"
              label="Ask if this is right for me"
              onPress={() => {
                newChat();
                setDraft(`Is the ${item.name} lab package right for me? `);
                router.dismissTo("/");
              }}
            />
          </SafeAreaView>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { padding: gutter, gap: 18, paddingBottom: 28, flexGrow: 1 },
  test: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingVertical: 8 },
  footer: {
    paddingHorizontal: gutter,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
});
