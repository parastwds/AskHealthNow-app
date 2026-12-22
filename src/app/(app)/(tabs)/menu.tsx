import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/app-header";
import { Icon } from "@/components/icon";
import { Avatar, Button, Card, Row, T } from "@/components/ui";
import { useCare } from "@/lib/care";
import { useChats } from "@/lib/chats";
import { useSession } from "@/lib/session";
import { colors, gutter, radius } from "@/theme/tokens";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function Menu() {
  const { session, signOut } = useSession();
  const { appointments, prescriptions } = useCare();
  const { chats } = useChats();
  if (!session) return null;
  const { user } = session;
  const open = appointments.filter((a) => a.status === "Pending" || a.status === "Confirmed").length;

  return (
    <View style={{ flex: 1 }}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.page}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open health profile"
          onPress={() => router.push("/health-profile")}
          style={({ pressed }) => [styles.profile, pressed && { backgroundColor: colors.blueTint }]}
        >
          <Avatar name={user.fullName} uri={user.avatar} size={60} />
          <View style={{ flex: 1 }}>
            <T variant="heading" numberOfLines={1}>
              {user.fullName}
            </T>
            <T variant="small" color={colors.muted} numberOfLines={1}>
              {user.email}
            </T>
          </View>
          <Icon name="chevron-right" size={20} color={colors.faint} />
        </Pressable>

        <Card>
          {user.role !== "admin" ? (
            <>
              <Row
                icon="calendar"
                title={user.role === "doctor" ? "Patient visits" : "My visits"}
                subtitle={open > 0 ? plural(open, "open visit", "open visits") : "None open"}
                onPress={() => router.push("/visits")}
              />
              <Row
                icon="pill"
                title="Prescriptions"
                subtitle={prescriptions.length > 0 ? plural(prescriptions.length, "prescription", "prescriptions") : "None yet"}
                onPress={() => router.push("/prescriptions")}
              />
            </>
          ) : null}
          <Row icon="clipboard-list" title="Medicines" subtitle="Prices and your medicine list" onPress={() => router.push("/medicines")} />
          <Row
            icon="message-circle"
            title="Chats"
            subtitle={chats.length > 0 ? plural(chats.length, "saved chat", "saved chats") : "None yet"}
            onPress={() => router.push("/chats")}
          />
          <Row icon="user" title="Health profile" subtitle="Contact and medical details" onPress={() => router.push("/health-profile")} last />
        </Card>

        <Card>
          <Row icon="ambulance" tone="red" title="Ambulance" subtitle="Emergency numbers" onPress={() => router.push("/ambulance")} last />
        </Card>

        <Button tone="danger" icon="log-out" label="Sign out" onPress={signOut} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: gutter, gap: 14, paddingBottom: 28 },
  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
});
