import { useState } from "react";
import { FlatList, Linking, RefreshControl, ScrollView, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/app-header";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-data";
import { Banner, Button, Chip, EmptyState, IconTile, Loading, SearchField, T, Tag } from "@/components/ui";
import type { MedicalStore } from "@/lib/api";
import { useCatalogue } from "@/lib/catalogue";
import { colors, gutter, radius } from "@/theme/tokens";

const FILTERS: { label: string; matches: (s: MedicalStore) => boolean }[] = [
  { label: "Pharmacies", matches: (s) => s.kind === "Pharmacy" },
  { label: "Chemists", matches: (s) => s.kind === "Chemist" },
  { label: "Medical stores", matches: (s) => s.kind === "Medical store" },
  { label: "Open 24 hours", matches: (s) => s.open24h },
  { label: "Home delivery", matches: (s) => s.delivers },
];

export default function Stores() {
  const { stores, error, refresh } = useCatalogue();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const needle = query.trim().toLowerCase();
  const matches = FILTERS.find((f) => f.label === filter)?.matches;
  const shown = (stores ?? []).filter(
    (s) =>
      (!matches || matches(s)) && (!needle || [s.name, s.kind, s.address, s.city].some((v) => v.toLowerCase().includes(needle)))
  );

  const open = (url: string, failure: string) => {
    setLinkError(null);
    Linking.openURL(url).catch(() => setLinkError(failure));
  };

  return (
    <View style={{ flex: 1 }}>
      <AppHeader />
      <FlatList
        data={shown}
        keyExtractor={(s) => s.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={styles.page}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor={colors.blue}
            onRefresh={async () => {
              setRefreshing(true);
              await refresh();
              setRefreshing(false);
            }}
          />
        }
        ListHeaderComponent={
          <View style={{ gap: 12 }}>
            <T variant="title" accessibilityRole="header">
              Medical stores
            </T>
            <SearchField value={query} onChangeText={setQuery} placeholder="Store name, area or city" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.chips}>
              <Chip label="All" selected={!filter} onPress={() => setFilter(null)} />
              {FILTERS.map(({ label }) => (
                <Chip key={label} label={label} selected={filter === label} onPress={() => setFilter(filter === label ? null : label)} />
              ))}
            </ScrollView>
            {linkError ? <Banner message={linkError} /> : null}
          </View>
        }
        ListEmptyComponent={
          !stores ? (
            error ? (
              <EmptyState icon="circle-alert" title="Couldn’t load stores" body={error} action={{ label: "Try again", onPress: refresh }} />
            ) : (
              <Loading label="Loading stores" />
            )
          ) : stores.length === 0 ? (
            <EmptyState icon="store" title="No stores yet" body="Pharmacies and chemists appear here once they’re added." />
          ) : (
            <EmptyState
              icon="store"
              title="No matching stores"
              body="Try another name, area or city."
              action={{
                label: "Clear filters",
                onPress: () => {
                  setQuery("");
                  setFilter(null);
                },
              }}
            />
          )
        }
        renderItem={({ item }) => <StoreCard store={item} onOpen={open} />}
      />
    </View>
  );
}

function StoreCard({ store, onOpen }: { store: MedicalStore; onOpen: (url: string, failure: string) => void }) {
  const { name, phone } = store;
  const place = `${store.address}, ${store.city}`;
  return (
    <View style={styles.card}>
      <View style={{ flexDirection: "row", gap: 14 }}>
        <IconTile icon="store" tone="green" size={48} />
        <View style={{ flex: 1, gap: 4 }}>
          <T variant="label">{name}</T>
          <Detail icon="map-pin" text={place} />
          {store.hours ? <Detail icon="clock" text={store.hours} /> : null}
          <View style={styles.tags}>
            <Tag label={store.kind} />
            {store.open24h ? <Tag label="24 hours" tone="green" /> : null}
            {store.delivers ? <Tag label="Home delivery" tone="grey" /> : null}
          </View>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {phone ? (
          <Button
            compact
            icon="phone"
            label="Call"
            style={{ flex: 1 }}
            onPress={() => onOpen(`tel:${phone.replace(/[^\d+]/g, "")}`, `This device can’t make calls. Dial ${phone} from a phone.`)}
          />
        ) : null}
        <Button
          compact
          tone="secondary"
          icon="map-pin"
          label="Directions"
          style={{ flex: 1 }}
          onPress={() =>
            onOpen(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${place}`)}`, "Couldn’t open maps.")
          }
        />
      </View>
    </View>
  );
}

function Detail({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
      <Icon name={icon} size={14} color={colors.muted} />
      <T variant="small" color={colors.muted} style={{ flex: 1 }}>
        {text}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: gutter, gap: 12, paddingBottom: 28 },
  bleed: { marginHorizontal: -gutter, flexGrow: 0 },
  chips: { paddingHorizontal: gutter, gap: 8 },
  card: {
    gap: 14,
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
});
