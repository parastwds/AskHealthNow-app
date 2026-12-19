import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card, EmptyState, Loading, ScreenHeader, T, Tag } from "@/components/ui";
import { personName, useCare } from "@/lib/care";
import { doctorName, shortDate } from "@/lib/format";
import { useSession } from "@/lib/session";
import { colors, gutter } from "@/theme/tokens";

export default function Prescriptions() {
  const { session } = useSession();
  const { prescriptions, isLoading, error, refresh } = useCare();
  const isDoctor = session?.user.role === "doctor";

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.card }} edges={["top"]}>
      <ScreenHeader title="Prescriptions" />
      <ScrollView style={{ backgroundColor: colors.canvas }} contentContainerStyle={styles.page}>
        {isLoading ? (
          <Loading label="Loading prescriptions" />
        ) : error && prescriptions.length === 0 ? (
          <EmptyState icon="circle-alert" title="Couldn’t load prescriptions" body={error} action={{ label: "Try again", onPress: refresh }} />
        ) : prescriptions.length === 0 ? (
          <EmptyState
            icon="pill"
            title="No prescriptions yet"
            body={isDoctor ? "Prescriptions you write will appear here." : "When a doctor prescribes for you, it will appear here."}
          />
        ) : (
          prescriptions.map((p) => (
            <Card key={p._id}>
              <View style={styles.head}>
                <View style={{ flex: 1 }}>
                  <T variant="label">{p.diagnosis || "Prescription"}</T>
                  <T variant="small" color={colors.muted}>
                    {isDoctor ? (personName(p.patient) ?? "Patient") : doctorName(personName(p.doctor))}, {shortDate(p.createdAt)}
                  </T>
                </View>
                <Tag label={p.status} tone={p.status === "Active" ? "green" : "grey"} />
              </View>
              {p.medicines.map((x) => (
                <View key={x._id} style={styles.medicine}>
                  <T variant="smallStrong">{[x.medicineName, x.dosage].filter(Boolean).join(", ")}</T>
                  <T variant="small" color={colors.muted}>
                    {[x.frequency, x.duration, x.instructions].filter(Boolean).join(", ")}
                  </T>
                </View>
              ))}
              {p.notes ? (
                <View style={styles.medicine}>
                  <T variant="tiny" color={colors.muted}>
                    Notes
                  </T>
                  <T variant="small">{p.notes}</T>
                </View>
              ) : null}
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { padding: gutter, gap: 12, paddingBottom: 40, flexGrow: 1 },
  head: { flexDirection: "row", alignItems: "flex-start", gap: 10, padding: 16 },
  medicine: { paddingHorizontal: 16, paddingVertical: 11, borderTopWidth: 1, borderTopColor: colors.line },
});
