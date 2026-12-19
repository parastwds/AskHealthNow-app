import { Pressable, StyleSheet, View } from "react-native";

import { Icon } from "@/components/icon";
import { Button, T } from "@/components/ui";
import { useCare } from "@/lib/care";
import { colors } from "@/theme/tokens";

// "Add" until the medicine is on the list, then a stepper.
export function QuantityControl({ id, name }: { id: string; name: string }) {
  const { medicineList, setQuantity } = useCare();
  const quantity = medicineList[id] ?? 0;
  if (quantity === 0) {
    return <Button compact tone="secondary" label="Add" onPress={() => setQuantity(id, 1)} />;
  }
  return (
    <View style={styles.stepper}>
      <Step icon={quantity === 1 ? "trash-2" : "minus"} label={`Remove one ${name}`} onPress={() => setQuantity(id, quantity - 1)} />
      <T variant="smallStrong" style={{ minWidth: 18, textAlign: "center" }} accessibilityLabel={`Quantity ${quantity}`}>
        {quantity}
      </T>
      <Step icon="plus" label={`Add one ${name}`} onPress={() => setQuantity(id, quantity + 1)} />
    </View>
  );
}

function Step({ icon, label, onPress }: { icon: "minus" | "plus" | "trash-2"; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.step}>
      <Icon name={icon} size={17} color={colors.blue} strokeWidth={2.4} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stepper: { flexDirection: "row", alignItems: "center", borderRadius: 14, backgroundColor: colors.blueTint },
  step: { width: 42, height: 44, alignItems: "center", justifyContent: "center" },
});
