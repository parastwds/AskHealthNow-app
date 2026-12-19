import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AssistantAvatar, Logo } from "@/components/brand";
import type { IconName } from "@/components/icon-data";
import { LanguageButton } from "@/components/language-button";
import { Button, IconTile, T, type IconTone } from "@/components/ui";
import { colors } from "@/theme/tokens";

const FEATURES: { icon: IconName; tone: IconTone; title: string; body: string }[] = [
  { icon: "message-circle", tone: "blue", title: "Ask about symptoms", body: "Get clear information from the AI assistant" },
  { icon: "stethoscope", tone: "blue", title: "Book a doctor", body: "By video or in person" },
  { icon: "flask-conical", tone: "green", title: "Compare tests and medicines", body: "See what’s included and what it costs" },
];

export default function Welcome() {
  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.page} bounces={false}>
        <View style={styles.top}>
          <Logo height={32} />
          <LanguageButton />
        </View>

        <View style={styles.main}>
          <AssistantAvatar size={116} />
          <View style={{ gap: 10 }}>
            <T variant="hero" accessibilityRole="header">
              Your health assistant, ready to listen
            </T>
            <T color={colors.muted}>Tell us how you feel and get help finding the right next step.</T>
          </View>
          <View style={{ gap: 16 }}>
            {FEATURES.map((f) => (
              <View key={f.title} style={styles.feature}>
                <IconTile icon={f.icon} tone={f.tone} size={46} />
                <View style={{ flex: 1 }}>
                  <T variant="label">{f.title}</T>
                  <T variant="small" color={colors.muted}>
                    {f.body}
                  </T>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <Button label="Create account" onPress={() => router.push("/sign-up")} />
          <Button tone="secondary" label="Sign in" onPress={() => router.push("/sign-in")} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  page: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 6, paddingBottom: 12 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  main: { flex: 1, justifyContent: "center", gap: 26, paddingVertical: 26 },
  feature: { flexDirection: "row", alignItems: "center", gap: 14 },
});
