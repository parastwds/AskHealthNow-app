import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-data";
import { Avatar, Banner, Button, Card, EmptyState, Loading, ScreenHeader, T, Tag, type TagTone } from "@/components/ui";
import { ApiError, type Appointment, type AppointmentStatus } from "@/lib/api";
import { useCare } from "@/lib/care";
import { doctorName, visitDate } from "@/lib/format";
import { useSession } from "@/lib/session";
import { careApi } from "@/lib/services";
import { colors, gutter } from "@/theme/tokens";

const STATUS: Record<AppointmentStatus, { label: string; tone: TagTone }> = {
  Pending: { label: "Waiting for doctor", tone: "amber" },
  Confirmed: { label: "Confirmed", tone: "green" },
  Completed: { label: "Completed", tone: "grey" },
  Cancelled: { label: "Cancelled", tone: "red" },
  Rescheduled: { label: "Rescheduled", tone: "blue" },
};

export default function Visits() {
  const { session } = useSession();
  const { appointments, isLoading, error, refresh } = useCare();
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const isDoctor = session?.user.role === "doctor";

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const act = async (id: string, action: "approve" | "cancel" | "complete") => {
    setBusyId(id);
    setActionError(null);
    try {
      await careApi.setAppointment(session?.token ?? "", id, action);
      await refresh();
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : "Couldn’t update this visit.");
    } finally {
      setBusyId(null);
    }
  };

  const confirmCancel = (id: string) =>
    Alert.alert("Cancel this visit?", "The patient will see it as cancelled.", [
      { text: "Keep visit", style: "cancel" },
      { text: "Cancel visit", style: "destructive", onPress: () => act(id, "cancel") },
    ]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.card }} edges={["top"]}>
      <ScreenHeader title={isDoctor ? "Patient visits" : "My visits"} />
      <ScrollView
        style={{ backgroundColor: colors.canvas }}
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
      >
        {actionError ? <Banner message={actionError} /> : null}
        {isLoading ? (
          <Loading label="Loading visits" />
        ) : error && appointments.length === 0 ? (
          <EmptyState icon="circle-alert" title="Couldn’t load visits" body={error} action={{ label: "Try again", onPress: refresh }} />
        ) : appointments.length === 0 ? (
          <EmptyState
            icon="calendar"
            title="No visits yet"
            body={isDoctor ? "Requests from patients will appear here." : "Book a doctor and the visit will appear here."}
            action={isDoctor ? undefined : { label: "Find a doctor", onPress: () => router.dismissTo("/doctors") }}
          />
        ) : (
          appointments.map((a) => (
            <VisitCard key={a._id} visit={a} isDoctor={isDoctor}>
              {isDoctor && a.status === "Pending" ? (
                <View style={styles.actions}>
                  <Button compact tone="danger" label="Decline" disabled={busyId === a._id} onPress={() => confirmCancel(a._id)} style={{ flex: 1 }} />
                  <Button compact tone="green" label="Accept" loading={busyId === a._id} onPress={() => act(a._id, "approve")} style={{ flex: 1 }} />
                </View>
              ) : isDoctor && a.status === "Confirmed" ? (
                <View style={styles.actions}>
                  <Button compact tone="danger" label="Cancel visit" disabled={busyId === a._id} onPress={() => confirmCancel(a._id)} style={{ flex: 1 }} />
                  <Button compact label="Mark done" loading={busyId === a._id} onPress={() => act(a._id, "complete")} style={{ flex: 1 }} />
                </View>
              ) : null}
            </VisitCard>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function VisitCard({ visit, isDoctor, children }: { visit: Appointment; isDoctor: boolean; children: React.ReactNode }) {
  const person = isDoctor ? visit.patient : visit.doctor;
  const details = typeof person === "string" ? undefined : person;
  const status = STATUS[visit.status];
  return (
    <Card style={{ padding: 16, gap: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Avatar name={details?.fullName} uri={details?.avatar} size={48} />
        <View style={{ flex: 1 }}>
          <T variant="label" numberOfLines={1}>
            {isDoctor ? (details?.fullName ?? "Patient") : doctorName(details?.fullName)}
          </T>
          <T variant="small" color={colors.muted} numberOfLines={1}>
            {(isDoctor ? details?.phone : details?.specialization) ?? ""}
          </T>
        </View>
      </View>
      <Tag label={status.label} tone={status.tone} />
      <View style={{ gap: 6 }}>
        <Line icon="calendar" text={`${visitDate(visit.appointmentDate)} at ${visit.appointmentTime}`} />
        <Line
          icon={visit.consultationType === "In-Person" ? "map-pin" : "video"}
          text={visit.consultationType === "In-Person" ? "In person" : "Video visit"}
        />
        {visit.symptoms ? <Line icon="file-text" text={visit.symptoms} /> : null}
      </View>
      {children}
    </Card>
  );
}

function Line({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={{ flexDirection: "row", gap: 9 }}>
      <View style={{ paddingTop: 2 }}>
        <Icon name={icon} size={16} color={colors.muted} />
      </View>
      <T variant="small" style={{ flex: 1 }}>
        {text}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: gutter, gap: 12, paddingBottom: 40, flexGrow: 1 },
  actions: { flexDirection: "row", gap: 10 },
});
