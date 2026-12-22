import { router } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Icon } from "@/components/icon";
import { QuantityControl } from "@/components/quantity";
import { Chip, EmptyState, Loading, ScreenHeader, SearchField, T, Tag } from "@/components/ui";
import { useCare } from "@/lib/care";
import { useCatalogue } from "@/lib/catalogue";
import { rupees } from "@/lib/format";
import { colors, gutter, radius } from "@/theme/tokens";

export default function Medicines() {
  const { medicineList } = useCare();
  const { medicines, error, refresh } = useCatalogue();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const needle = query.trim().toLowerCase();
  const categories = [...new Set((medicines ?? []).map((x) => x.category))];
  const shown = (medicines ?? []).filter(
    (x) =>
      (!category || x.category === category) &&
      (!needle || [x.name, x.generic, x.brand].some((v) => v.toLowerCase().includes(needle)))
  );
  // Skip saved medicines that have since left the catalogue.
  const count = (medicines ?? []).reduce((sum, x) => sum + (medicineList[x.id] ?? 0), 0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.card }} edges={["top", "bottom"]}>
      <ScreenHeader title="Medicines" />
      <View style={{ flex: 1, backgroundColor: colors.canvas }}>
        <FlatList
          data={shown}
          keyExtractor={(x) => x.id}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ padding: gutter, paddingBottom: count > 0 ? 96 : 28 }}
          ListHeaderComponent={
            <View style={{ gap: 12, marginBottom: 12 }}>
              <SearchField value={query} onChangeText={setQuery} placeholder="Medicine or ingredient" />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.chips}>
                <Chip label="All" selected={!category} onPress={() => setCategory(null)} />
                {categories.map((c) => (
                  <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(category === c ? null : c)} />
                ))}
              </ScrollView>
            </View>
          }
          ListEmptyComponent={
            !medicines ? (
              error ? (
                <EmptyState icon="circle-alert" title="Couldn’t load medicines" body={error} action={{ label: "Try again", onPress: refresh }} />
              ) : (
                <Loading label="Loading medicines" />
              )
            ) : medicines.length === 0 ? (
              <EmptyState icon="pill" title="No medicines yet" body="Medicines appear here once they’re added." />
            ) : (
              <EmptyState
                icon="pill"
                title="No matching medicines"
                body="Check the spelling, or search by ingredient such as paracetamol."
                action={{
                  label: "Clear filters",
                  onPress: () => {
                    setQuery("");
                    setCategory(null);
                  },
                }}
              />
            )
          }
          renderItem={({ item, index }) => (
            <View style={[styles.item, index === 0 && styles.first, index === shown.length - 1 && styles.last]}>
              <View style={{ flex: 1, gap: 2 }}>
                <T variant="label">{item.name}</T>
                <T variant="small" color={colors.muted}>
                  {item.generic}, {item.brand}
                </T>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 }}>
                  <T variant="smallStrong">{rupees(item.price)}</T>
                  {item.rx ? <Tag label="Needs prescription" tone="amber" /> : null}
                </View>
              </View>
              <QuantityControl id={item.id} name={item.name} />
            </View>
          )}
        />
        {count > 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/medicine-list")}
            style={({ pressed }) => [styles.bar, pressed && { backgroundColor: colors.blueDeep }]}
          >
            <Icon name="clipboard-list" size={20} color={colors.white} />
            <T variant="label" color={colors.white} style={{ flex: 1 }}>
              {count} {count === 1 ? "item" : "items"} on your list
            </T>
            <T variant="label" color={colors.white}>
              View
            </T>
            <Icon name="chevron-right" size={19} color={colors.white} />
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bleed: { marginHorizontal: -gutter, flexGrow: 0 },
  chips: { paddingHorizontal: gutter, gap: 8 },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: colors.line,
  },
  first: { borderTopWidth: 1, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
  last: { borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg },
  bar: {
    position: "absolute",
    left: gutter,
    right: gutter,
    bottom: 12,
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 18,
    borderRadius: radius.md,
    backgroundColor: colors.blue,
  },
});
