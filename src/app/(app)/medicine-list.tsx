import { router } from "expo-router";
import { ScrollView, Share, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { QuantityControl } from "@/components/quantity";
import { Banner, Button, Card, EmptyState, Loading, ScreenHeader, T } from "@/components/ui";
import { useCare } from "@/lib/care";
import { useCatalogue } from "@/lib/catalogue";
import { rupees } from "@/lib/format";
import { colors, gutter } from "@/theme/tokens";

export default function MedicineList() {
  const { medicineList, clearMedicineList } = useCare();
  const { medicines, error, refresh } = useCatalogue();
  const items = (medicines ?? []).filter((x) => medicineList[x.id]);
  const total = items.reduce((sum, x) => sum + x.price * medicineList[x.id], 0);
  const needsRx = items.some((x) => x.rx);

  const share = () => {
    const lines = items.map((x) => `• ${x.name} (${x.generic}) × ${medicineList[x.id]}${x.rx ? ", prescription needed" : ""}`);
    Share.share({ message: `My medicine list\n${lines.join("\n")}` }).catch(() => {});
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.card }} edges={["top"]}>
      <ScreenHeader
        title="Medicine list"
        right={items.length > 0 ? <Button compact tone="secondary" label="Clear" onPress={clearMedicineList} /> : null}
      />
      <ScrollView style={{ backgroundColor: colors.canvas }} contentContainerStyle={styles.page}>
        {!medicines && Object.keys(medicineList).length > 0 ? (
          error ? (
            <EmptyState icon="circle-alert" title="Couldn’t load your list" body={error} action={{ label: "Try again", onPress: refresh }} />
          ) : (
            <Loading label="Loading your list" />
          )
        ) : items.length === 0 ? (
          <EmptyState
            icon="pill"
            title="Your list is empty"
            body="Add medicines, then send the list to your pharmacy."
            action={{ label: "Browse medicines", onPress: () => router.dismissTo("/medicines") }}
          />
        ) : (
          <>
            <Card>
              {items.map((x, i) => (
                <View key={x.id} style={[styles.item, i < items.length - 1 && styles.divider]}>
                  <View style={{ flex: 1 }}>
                    <T variant="label">{x.name}</T>
                    <T variant="small" color={colors.muted}>
                      {rupees(x.price * medicineList[x.id])}
                    </T>
                  </View>
                  <QuantityControl id={x.id} name={x.name} />
                </View>
              ))}
            </Card>
            <View style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 4 }}>
              <T color={colors.muted}>Estimated total</T>
              <T variant="label">{rupees(total)}</T>
            </View>
            {needsRx ? (
              <Banner tone="info" message="Some items need a prescription. Show it to the pharmacist when you collect them." />
            ) : null}
          </>
        )}
      </ScrollView>
      {items.length > 0 ? (
        <SafeAreaView edges={["bottom"]} style={styles.footer}>
          <Button icon="share" label="Send to a pharmacy" onPress={share} />
          <T variant="tiny" color={colors.muted} style={{ textAlign: "center" }}>
            Ordering in the app isn’t available yet. Prices are a guide.
          </T>
        </SafeAreaView>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { padding: gutter, gap: 14, paddingBottom: 28, flexGrow: 1 },
  item: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.line },
  footer: {
    paddingHorizontal: gutter,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 8,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
});
