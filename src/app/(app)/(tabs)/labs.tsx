import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/app-header";
import { toIconName } from "@/components/icon";
import { EmptyState, IconTile, Loading, SearchField, T } from "@/components/ui";
import { useCatalogue } from "@/lib/catalogue";
import { rupees } from "@/lib/format";
import { colors, gutter, radius } from "@/theme/tokens";

export default function Labs() {
  const { labPackages, error, refresh } = useCatalogue();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = (labPackages ?? []).filter(
    (p) => !needle || [p.name, p.about, ...p.includes].some((v) => v.toLowerCase().includes(needle))
  );

  return (
    <View style={{ flex: 1 }}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <T variant="title" accessibilityRole="header">
          Diagnostic labs
        </T>
        <SearchField value={query} onChangeText={setQuery} placeholder="Test or package, e.g. thyroid" />
        {!labPackages ? (
          error ? (
            <EmptyState icon="circle-alert" title="Couldn’t load lab tests" body={error} action={{ label: "Try again", onPress: refresh }} />
          ) : (
            <Loading label="Loading lab tests" />
          )
        ) : labPackages.length === 0 ? (
          <EmptyState icon="flask-conical" title="No lab tests yet" body="Packages appear here once they’re added." />
        ) : shown.length === 0 ? (
          <EmptyState
            icon="flask-conical"
            title="No matching tests"
            body="Try a shorter name, such as “sugar” or “vitamin”."
            action={{ label: "Clear search", onPress: () => setQuery("") }}
          />
        ) : null}
        {shown.map((p) => {
          const match = needle ? p.includes.find((t) => t.toLowerCase().includes(needle)) : undefined;
          return (
            <Pressable
              key={p.id}
              accessibilityRole="button"
              accessibilityLabel={`${p.name}, ${p.tests} tests, ${rupees(p.price)}`}
              onPress={() => router.push({ pathname: "/lab/[id]", params: { id: p.id } })}
              style={({ pressed }) => [styles.card, pressed && { backgroundColor: colors.blueTint }]}
            >
              <IconTile icon={toIconName(p.icon, "flask-conical")} tone="green" size={48} />
              <View style={{ flex: 1, gap: 3 }}>
                <View style={{ flexDirection: "row", gap: 10 }}>
                  <T variant="label" style={{ flex: 1 }}>
                    {p.name}
                  </T>
                  <T variant="label">{rupees(p.price)}</T>
                </View>
                <T variant="small" color={colors.muted}>
                  {match ? `Includes ${match}` : p.about}
                </T>
                <T variant="tiny" color={colors.greenDeep} style={{ marginTop: 3 }}>
                  {p.tests} tests, report in {p.reportIn}
                </T>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: gutter, gap: 12, paddingBottom: 28 },
  card: {
    flexDirection: "row",
    gap: 14,
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
});
