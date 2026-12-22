import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/app-header";
import { Icon } from "@/components/icon";
import { Avatar, Chip, EmptyState, Loading, SearchField, T, Tag } from "@/components/ui";
import { ApiError, careApi, type User } from "@/lib/api";
import { doctorName } from "@/lib/format";
import { useSession } from "@/lib/session";
import { SPECIALTIES, toSpecialty } from "@/lib/specialties";
import { colors, gutter, radius } from "@/theme/tokens";

export default function Doctors() {
  const { session } = useSession();
  const token = session?.token ?? "";
  const [doctors, setDoctors] = useState<User[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState("");
  const [specialty, setSpecialty] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setDoctors(await careApi.doctors(token));
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn’t load doctors.");
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const needle = query.trim().toLowerCase();
  const shown = (doctors ?? []).filter(
    (d) =>
      (!specialty || toSpecialty(d.specialization) === specialty) &&
      (!needle || [d.fullName, toSpecialty(d.specialization) ?? d.specialization, d.address].some((v) => v?.toLowerCase().includes(needle)))
  );

  return (
    <View style={{ flex: 1 }}>
      <AppHeader />
      <ScrollView
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor={colors.blue}
            onRefresh={async () => {
              setRefreshing(true);
              await load();
              setRefreshing(false);
            }}
          />
        }
      >
        <T variant="title" accessibilityRole="header">
          Find a doctor
        </T>
        <SearchField value={query} onChangeText={setQuery} placeholder="Name, specialty or area" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.chips}>
          <Chip label="All" selected={!specialty} onPress={() => setSpecialty(null)} />
          {SPECIALTIES.map((s) => (
            <Chip key={s} label={s} selected={specialty === s} onPress={() => setSpecialty(specialty === s ? null : s)} />
          ))}
        </ScrollView>

        {error && !doctors ? (
          <EmptyState icon="circle-alert" title="Couldn’t load doctors" body={error} action={{ label: "Try again", onPress: load }} />
        ) : !doctors ? (
          <Loading label="Loading doctors" />
        ) : shown.length === 0 ? (
          <EmptyState
            icon="stethoscope"
            title={doctors.length === 0 ? "No doctors yet" : specialty && !needle ? `No ${specialty} doctors yet` : "No matches"}
            body={
              doctors.length === 0
                ? "Doctors appear here as soon as they join AskHealthNow."
                : specialty && !needle
                  ? "Try another specialty, or check back soon."
                  : "Try a different name or specialty."
            }
            action={
              doctors.length > 0
                ? {
                    label: specialty && !needle ? "Show all doctors" : "Clear filters",
                    onPress: () => {
                      setQuery("");
                      setSpecialty(null);
                    },
                  }
                : undefined
            }
          />
        ) : (
          shown.map((doctor) => <DoctorCard key={doctor._id} doctor={doctor} />)
        )}
      </ScrollView>
    </View>
  );
}

function DoctorCard({ doctor }: { doctor: User }) {
  const name = doctorName(doctor.fullName);
  const specialty = toSpecialty(doctor.specialization) ?? doctor.specialization;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${specialty ?? "Doctor"}. View and book`}
      onPress={() => router.push({ pathname: "/doctor/[id]", params: { id: doctor._id } })}
      style={({ pressed }) => [styles.card, pressed && { backgroundColor: colors.blueTint }]}
    >
      <Avatar name={doctor.fullName} uri={doctor.avatar} size={58} />
      <View style={{ flex: 1, gap: 3 }}>
        <T variant="label" numberOfLines={1}>
          {name}
        </T>
        <T variant="small" color={colors.muted} numberOfLines={1}>
          {[specialty, doctor.experience ? `${doctor.experience} yrs experience` : null].filter(Boolean).join(", ")}
        </T>
        {doctor.address ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Icon name="map-pin" size={14} color={colors.muted} />
            <T variant="small" color={colors.muted} numberOfLines={1} style={{ flex: 1 }}>
              {doctor.address}
            </T>
          </View>
        ) : null}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 }}>
          {doctor.verified ? <Tag label="Verified" tone="green" /> : null}
          {doctor.consultationFee ? <T variant="smallStrong">${doctor.consultationFee} per visit</T> : null}
        </View>
      </View>
      <Icon name="chevron-right" size={20} color={colors.faint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { padding: gutter, gap: 12, paddingBottom: 28 },
  bleed: { marginHorizontal: -gutter, flexGrow: 0 },
  chips: { paddingHorizontal: gutter, gap: 8 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
});
