import { useState } from "react";
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Avatar, Banner, Button, Card, Chip, Field, ScreenHeader, T } from "@/components/ui";
import { ApiError, careApi, type ProfileUpdate, type User } from "@/lib/api";
import { visitDate } from "@/lib/format";
import { useSession } from "@/lib/session";
import { SPECIALTIES, toSpecialty } from "@/lib/specialties";
import { useKeyboardVisible } from "@/lib/use-keyboard-visible";
import { BLOOD_GROUPS } from "@/lib/validation";
import { colors, gutter } from "@/theme/tokens";

const capitalise = (s?: string) => (s ? s[0].toUpperCase() + s.slice(1) : undefined);

export default function HealthProfile() {
  const { session } = useSession();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  if (!session) return null;
  const { user } = session;

  const rows: [string, string | undefined][] = [
    ["Email", user.email],
    ["Phone", user.phone],
    ["Date of birth", user.dob ? visitDate(user.dob).replace(/^\w+, /, "") : undefined],
    ["Gender", capitalise(user.gender)],
    ["Blood group", user.bloodGroup],
    ["Address", user.address],
    ["Occupation", user.occupation],
    ...(user.role === "doctor"
      ? ([
          ["Specialization", toSpecialty(user.specialization) ?? user.specialization],
          ["Qualification", user.qualification],
          ["Experience", user.experience ? `${user.experience} years` : undefined],
          ["Fee per visit", user.consultationFee ? `$${user.consultationFee}` : undefined],
        ] as [string, string | undefined][])
      : ([["Medical history", user.medicalHistory]] as [string, string | undefined][])),
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.card }} edges={["top"]}>
      <ScreenHeader
        title={editing ? "Edit profile" : "Health profile"}
        right={
          editing ? null : (
            <Button
              compact
              tone="secondary"
              icon="pencil"
              label="Edit"
              onPress={() => {
                setSaved(false);
                setEditing(true);
              }}
            />
          )
        }
      />
      {editing ? (
        <EditForm
          user={user}
          token={session.token}
          onDone={(didSave) => {
            setEditing(false);
            setSaved(didSave);
          }}
        />
      ) : (
        <ScrollView style={{ backgroundColor: colors.canvas }} contentContainerStyle={styles.page}>
          {saved ? <Banner tone="success" message="Profile saved." /> : null}
          <View style={{ alignItems: "center", gap: 8, paddingVertical: 8 }}>
            <Avatar name={user.fullName} uri={user.avatar} size={84} />
            <T variant="title" style={{ textAlign: "center" }}>
              {user.fullName}
            </T>
          </View>
          <Card>
            {rows.map(([label, value], i) => (
              <View key={label} style={[styles.row, i < rows.length - 1 && styles.divider]}>
                <T variant="small" color={colors.muted}>
                  {label}
                </T>
                <T variant="smallStrong" color={value ? colors.ink : colors.muted} style={styles.value}>
                  {value || "Not added"}
                </T>
              </View>
            ))}
          </Card>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function EditForm({ user, token, onDone }: { user: User; token: string; onDone: (saved: boolean) => void }) {
  const { updateUser } = useSession();
  const isDoctor = user.role === "doctor";
  const typing = useKeyboardVisible();
  const [phone, setPhone] = useState(user.phone ?? "");
  const [address, setAddress] = useState(user.address ?? "");
  const [occupation, setOccupation] = useState(user.occupation ?? "");
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup ?? "");
  const [medicalHistory, setMedicalHistory] = useState(user.medicalHistory ?? "");
  const [specialization, setSpecialization] = useState(toSpecialty(user.specialization) ?? user.specialization ?? "");
  const [qualification, setQualification] = useState(user.qualification ?? "");
  const [fee, setFee] = useState(user.consultationFee ? String(user.consultationFee) : "");
  const [phoneError, setPhoneError] = useState<string>();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (phone.replace(/\D/g, "").length < 7) {
      setPhoneError("Enter a valid phone number.");
      return;
    }
    const body: ProfileUpdate = {
      phone: phone.trim(),
      address: address.trim(),
      occupation: occupation.trim(),
      bloodGroup,
      ...(isDoctor
        ? {
            specialization,
            qualification: qualification.trim(),
            ...(fee ? { consultationFee: Number(fee) } : {}),
          }
        : { medicalHistory: medicalHistory.trim() }),
    };
    setBusy(true);
    setError(null);
    try {
      await updateUser({ ...user, ...(await careApi.updateProfile(token, body)) });
      onDone(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn’t save your profile.");
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.canvas }} behavior="padding" keyboardVerticalOffset={100}>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <Field
          label="Phone"
          icon="phone"
          value={phone}
          error={phoneError}
          keyboardType="phone-pad"
          onChangeText={(v) => {
            setPhone(v.replace(/[^\d+\s-]/g, ""));
            setPhoneError(undefined);
          }}
        />
        <Field label="Address" icon="map-pin" value={address} onChangeText={setAddress} placeholder="Area and city" />
        <Field label="Occupation" icon="briefcase-business" value={occupation} onChangeText={setOccupation} />
        <View style={{ gap: 8 }}>
          <T variant="smallStrong">Blood group</T>
          <View style={styles.wrap}>
            {BLOOD_GROUPS.map((g) => (
              <Chip key={g} label={g} selected={bloodGroup === g} onPress={() => setBloodGroup(g)} />
            ))}
          </View>
        </View>
        {isDoctor ? (
          <>
            <View style={{ gap: 8 }}>
              <T variant="smallStrong">Specialization</T>
              <View style={styles.wrap}>
                {SPECIALTIES.map((s) => (
                  <Chip key={s} label={s} selected={specialization === s} onPress={() => setSpecialization(s)} />
                ))}
              </View>
            </View>
            <Field label="Qualification" icon="file-text" value={qualification} onChangeText={setQualification} placeholder="MBBS, MD" />
            <Field
              label="Fee per visit ($)"
              value={fee}
              keyboardType="number-pad"
              onChangeText={(v) => setFee(v.replace(/\D/g, "").slice(0, 6))}
              placeholder="40"
            />
          </>
        ) : (
          <Field
            label="Medical history"
            multiline
            value={medicalHistory}
            onChangeText={setMedicalHistory}
            placeholder="Conditions, allergies, past surgeries"
          />
        )}
      </ScrollView>
      {typing ? null : (
      <SafeAreaView edges={["bottom"]} style={styles.footer}>
        {error ? <Banner message={error} /> : null}
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Button tone="secondary" label="Cancel" disabled={busy} onPress={() => onDone(false)} style={{ flex: 1 }} />
          <Button label="Save" loading={busy} onPress={save} style={{ flex: 1 }} />
        </View>
      </SafeAreaView>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { padding: gutter, gap: 16, paddingBottom: 32 },
  row: { flexDirection: "row", gap: 16, paddingHorizontal: 16, paddingVertical: 13 },
  value: { flex: 1, textAlign: "right" },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.line },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  footer: {
    paddingHorizontal: gutter,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 10,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
});
