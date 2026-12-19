import { useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Icon } from "@/components/icon";
import { Banner, Card, ScreenHeader, T } from "@/components/ui";
import { colors, gutter, radius } from "@/theme/tokens";

// India's national numbers.
const NUMBERS = [
  { number: "108", title: "Ambulance" },
  { number: "112", title: "Any emergency" },
];

const SIGNS = [
  "Chest pain, or pain spreading to the arm or jaw",
  "Trouble breathing",
  "Face drooping, weak arm or slurred speech",
  "Heavy bleeding that won’t stop",
  "Fainting or not responding",
];

export default function Ambulance() {
  const [error, setError] = useState<string | null>(null);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.card }} edges={["top"]}>
      <ScreenHeader title="Ambulance" />
      <ScrollView style={{ backgroundColor: colors.canvas }} contentContainerStyle={styles.page}>
        {NUMBERS.map(({ number, title }, i) => (
          <Pressable
            key={number}
            accessibilityRole="button"
            accessibilityLabel={`Call ${title}, ${number}`}
            onPress={() =>
              Linking.openURL(`tel:${number}`).catch(() => setError(`This device can’t make calls. Dial ${number} from a phone.`))
            }
            style={({ pressed }) => [styles.call, i > 0 && styles.callAlt, pressed && { opacity: 0.85 }]}
          >
            <Icon name="phone" size={26} color={i > 0 ? colors.red : colors.white} />
            <View style={{ flex: 1 }}>
              <T variant="heading" color={i > 0 ? colors.red : colors.white}>
                Call {number}
              </T>
              <T variant="small" color={i > 0 ? colors.red : colors.white}>
                {title}
              </T>
            </View>
          </Pressable>
        ))}
        {error ? <Banner message={error} /> : null}
        <Card style={{ padding: 16, gap: 10 }}>
          <T variant="label" accessibilityRole="header">
            Call right away for
          </T>
          {SIGNS.map((sign) => (
            <View key={sign} style={{ flexDirection: "row", gap: 10 }}>
              <View style={{ paddingTop: 3 }}>
                <Icon name="circle-alert" size={18} color={colors.red} />
              </View>
              <T style={{ flex: 1 }}>{sign}</T>
            </View>
          ))}
        </Card>
        <T variant="small" color={colors.muted}>
          These numbers work in India. Elsewhere, call your local emergency number.
        </T>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { padding: gutter, gap: 12, paddingBottom: 40 },
  call: { flexDirection: "row", alignItems: "center", gap: 16, padding: 18, borderRadius: radius.lg, backgroundColor: colors.red },
  callAlt: { backgroundColor: colors.redTint },
});
