import { router } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/app-header";
import { Icon } from "@/components/icon";
import { QuantityControl } from "@/components/quantity";
import { Chip, EmptyState, SearchField, T, Tag } from "@/components/ui";
import { useCare } from "@/lib/care";
import { MEDICINE_CATEGORIES, MEDICINES, type MedicineCategory } from "@/lib/catalogue";
import { rupees } from "@/lib/format";
import { colors, gutter, radius } from "@/theme/tokens";

export default function Stores() {
  const { medicineList } = useCare();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<MedicineCategory | null>(null);
  const needle = query.trim().toLowerCase();
  const shown = MEDICINES.filter(
    (x) =>
      (!category || x.category === category) &&
      (!needle || [x.name, x.generic, x.brand].some((v) => v.toLowerCase().includes(needle)))
  );
  const count = Object.values(medicineList).reduce((sum, n) => sum + n, 0);

  return (
    <View style={{ flex: 1 }}>
      <AppHeader />
      <FlatList
        data={shown}
        keyExtractor={(x) => x.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ padding: gutter, paddingBottom: count > 0 ? 96 : 28 }}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 12 }}>
            <T variant="title" accessibilityRole="header">
              Medical stores
            </T>
            <SearchField value={query} onChangeText={setQuery} placeholder="Medicine or ingredient" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.chips}>
              <Chip label="All" selected={!category} onPress={() => setCategory(null)} />
              {MEDICINE_CATEGORIES.map((c) => (
                <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(category === c ? null : c)} />
              ))}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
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
