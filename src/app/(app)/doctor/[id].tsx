import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState, type ReactNode } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Avatar, Banner, Button, Card, Chip, EmptyState, Field, IconTile, Loading, ScreenHeader, T, Tag } from "@/components/ui";
import { ApiError, careApi, type ConsultationType, type User } from "@/lib/api";
import { useCare } from "@/lib/care";
import { doctorName, upcomingDays, visitDate } from "@/lib/format";
import { useSession } from "@/lib/session";
import { toSpecialty } from "@/lib/specialties";
import { useKeyboardVisible } from "@/lib/use-keyboard-visible";
import { colors, gutter, radius } from "@/theme/tokens";

const TIMES = ["9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM"];
const VISIT_TYPES: { value: ConsultationType; label: string }[] = [
  { value: "Video Consultation", label: "Video" },
  { value: "In-Person", label: "In person" },
];

function hasPassed(dayKey: string, time: string): boolean {
  const [, h, min, half] = time.match(/(\d+):(\d+) (AM|PM)/)!;
  const [y, mo, d] = dayKey.split("-").map(Number);
  return new Date(y, mo - 1, d, (Number(h) % 12) + (half === "PM" ? 12 : 0), Number(min)).getTime() <= Date.now();
}

export default function DoctorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useSession();
  const { refresh } = useCare();
  const token = session?.token ?? "";
  const typing = useKeyboardVisible();
  const canBook = session?.user.role === "patient";

  const [doctor, setDoctor] = useState<User | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [days] = useState(() => {
    const all = upcomingDays(15);
    // Skip today once its last slot has gone.
    return hasPassed(all[0].key, TIMES[TIMES.length - 1]) ? all.slice(1) : all.slice(0, 14);
  });
  const [day, setDay] = useState(days[0].key);
  const [time, setTime] = useState<string | null>(null);
  const [visitType, setVisitType] = useState<ConsultationType>("Video Consultation");
  const [symptoms, setSymptoms] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    let cancelled = false;
    careApi
      .doctor(token, id)
      .then((d) => !cancelled && (setDoctor(d), setLoadError(null)))
      .catch((e) => !cancelled && setLoadError(e instanceof ApiError ? e.message : "Couldn’t load this doctor."));
    return () => {
      cancelled = true;
    };
  }, [token, id, attempt]);

  const book = async () => {
    if (!time) {
      setError("Choose a time first.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await careApi.book(token, {
        doctorId: id,
        appointmentDate: day,
        appointmentTime: time,
        consultationType: visitType,
        symptoms: symptoms.trim(),
      });
      setBooked(true);
      refresh();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn’t send your request. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const name = doctorName(doctor?.fullName);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.card }} edges={["top"]}>
      <ScreenHeader title={booked ? "Request sent" : "Book a visit"} />
      <View style={{ flex: 1, backgroundColor: colors.canvas }}>
        {loadError ? (
          <EmptyState
            icon="circle-alert"
            title="Couldn’t load this doctor"
            body={loadError}
            action={{ label: "Try again", onPress: () => setAttempt(attempt + 1) }}
          />
        ) : !doctor ? (
          <Loading label="Loading doctor" />
        ) : booked ? (
          <View style={styles.done}>
            <IconTile icon="check" tone="green" size={76} />
            <T variant="title" style={{ textAlign: "center" }}>
              Request sent to {name}
            </T>
            <T color={colors.muted} style={{ textAlign: "center" }}>
              {visitDate(day)} at {time}, {visitType === "In-Person" ? "in person" : "by video"}. You’ll see it as confirmed
              once the doctor accepts.
            </T>
            <View style={{ alignSelf: "stretch", gap: 10, marginTop: 14 }}>
              <Button label="See my visits" onPress={() => router.replace("/visits")} />
              <Button tone="secondary" label="Done" onPress={() => router.back()} />
            </View>
          </View>
        ) : (
          <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" keyboardVerticalOffset={100}>
            <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
              <Card style={styles.profile}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                  <Avatar name={doctor.fullName} uri={doctor.avatar} size={68} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <T variant="heading">{name}</T>
                    <T variant="small" color={colors.muted}>
                      {[toSpecialty(doctor.specialization) ?? doctor.specialization, doctor.qualification].filter(Boolean).join(", ") || "Doctor"}
                    </T>
                    {doctor.verified ? <Tag label="Verified" tone="green" /> : null}
                  </View>
                </View>
                <View style={styles.facts}>
                  <Fact label="Experience" value={doctor.experience ? `${doctor.experience} years` : "Not listed"} />
                  <Fact label="Fee" value={doctor.consultationFee ? `$${doctor.consultationFee}` : "Not listed"} />
                  <Fact label="Location" value={doctor.address || "Not listed"} />
                </View>
                {doctor.bio ? <T variant="small">{doctor.bio}</T> : null}
              </Card>

              {canBook ? (
                <>
                  <Section title="Visit type">
                    <View style={styles.wrap}>
                      {VISIT_TYPES.map((v) => (
                        <Chip key={v.value} label={v.label} selected={visitType === v.value} onPress={() => setVisitType(v.value)} />
                      ))}
                    </View>
                  </Section>

                  <Section title="Day">
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.days}>
                      {days.map((d) => {
                        const on = d.key === day;
                        return (
                          <Pressable
                            key={d.key}
                            accessibilityRole="radio"
                            accessibilityState={{ selected: on }}
                            accessibilityLabel={`${d.weekday} ${d.day} ${d.month}`}
                            onPress={() => {
                              setDay(d.key);
                              if (time && hasPassed(d.key, time)) setTime(null);
                            }}
                            style={[styles.day, on && styles.dayOn]}
                          >
                            <T variant="tiny" color={on ? colors.blueDeep : colors.muted}>
                              {d.weekday}
                            </T>
                            <T variant="heading" color={on ? colors.blueDeep : colors.ink}>
                              {d.day}
                            </T>
                            <T variant="tiny" color={on ? colors.blueDeep : colors.muted}>
                              {d.month}
                            </T>
                          </Pressable>
                        );
                      })}
                    </ScrollView>
                  </Section>

                  <Section title="Preferred time">
                    <View style={styles.wrap}>
                      {TIMES.map((t) => (
                        <Chip
                          key={t}
                          label={t}
                          selected={time === t}
                          disabled={hasPassed(day, t)}
                          onPress={() => {
                            setTime(t);
                            setError(null);
                          }}
                        />
                      ))}
                    </View>
                  </Section>

                  <Field
                    label="What’s the visit about? (optional)"
                    multiline
                    value={symptoms}
                    onChangeText={setSymptoms}
                    maxLength={500}
                    placeholder="Symptoms, how long you’ve had them, medicines you take"
                  />
                </>
              ) : (
                <Banner tone="info" message="Only patient accounts can book visits." />
              )}
            </ScrollView>
            {canBook && !typing ? (
              <SafeAreaView edges={["bottom"]} style={styles.footer}>
                {error ? <Banner message={error} /> : null}
                <Button label={time ? `Request ${time}` : "Request visit"} onPress={book} loading={busy} />
              </SafeAreaView>
            ) : null}
          </KeyboardAvoidingView>
        )}
      </View>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <T variant="label" accessibilityRole="header">
        {title}
      </T>
      {children}
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <T variant="tiny" color={colors.muted}>
        {label}
      </T>
      <T variant="smallStrong" numberOfLines={2}>
        {value}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: gutter, gap: 22, paddingBottom: 28 },
  profile: { padding: 16, gap: 14 },
  facts: { flexDirection: "row", gap: 12, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.line },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  bleed: { marginHorizontal: -gutter },
  days: { paddingHorizontal: gutter, gap: 8 },
  day: {
    width: 60,
    paddingVertical: 10,
    alignItems: "center",
    gap: 1,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  dayOn: { backgroundColor: colors.blueTint, borderColor: colors.blue },
  footer: {
    paddingHorizontal: gutter,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 10,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  done: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 24, paddingBottom: 90 },
});
