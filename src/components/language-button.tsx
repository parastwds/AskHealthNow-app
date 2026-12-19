import { useRef, useState, type ComponentRef } from "react";
import { Dimensions, Modal, Pressable, StyleSheet, View } from "react-native";

import { Icon } from "@/components/icon";
import { T } from "@/components/ui";
import { colors, radius } from "@/theme/tokens";

// Only English ships today; add entries here as translations land.
export const LANGUAGES = [{ code: "en", label: "English" }] as const;
export type LanguageCode = (typeof LANGUAGES)[number]["code"];

const MENU_WIDTH = 220;

export function LanguageButton({
  value = "en",
  onChange,
}: {
  value?: LanguageCode;
  onChange?: (code: LanguageCode) => void;
}) {
  const anchorRef = useRef<ComponentRef<typeof View>>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, right: 0 });
  const current = LANGUAGES.find((l) => l.code === value) ?? LANGUAGES[0];

  const show = () => {
    // Anchor the menu just below the button, right-aligned with it.
    anchorRef.current?.measureInWindow((x, y, width, height) => {
      const windowWidth = Dimensions.get("window").width;
      setPosition({ top: y + height + 8, right: Math.max(16, windowWidth - (x + width)) });
      setOpen(true);
    });
  };

  return (
    <>
      <View ref={anchorRef} collapsable={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Language: ${current.label}`}
          accessibilityHint="Opens the language menu"
          onPress={show}
          hitSlop={8}
          style={({ pressed }) => [styles.button, pressed && { backgroundColor: colors.blueTint }]}
        >
          <Icon name="globe" size={14} color={colors.muted} strokeWidth={2} />
          <T variant="smallStrong">
            {current.code.toUpperCase()}
          </T>
          <Icon name="chevron-down" size={14} color={colors.muted} strokeWidth={2} />
        </Pressable>
      </View>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} accessibilityLabel="Close language menu" />
        <View style={[styles.menu, { top: position.top, right: position.right }]} accessibilityRole="menu">
          <T variant="tiny" color={colors.muted} style={styles.menuLabel}>
            Language
          </T>
          {LANGUAGES.map((lang) => {
            const selected = lang.code === current.code;
            return (
              <Pressable
                key={lang.code.toUpperCase()}
                accessibilityRole="menuitem"
                accessibilityState={{ selected }}
                onPress={() => {
                  onChange?.(lang.code);
                  setOpen(false);
                }}
                style={({ pressed }) => [styles.option, (pressed || selected) && { backgroundColor: colors.blueTint }]}
              >
                <T variant="label" style={{ flex: 1 }}>
                  {lang.label}
                </T>
                <T variant="tiny" color={colors.muted}>
                  {lang.code}
                </T>
                {selected ? <Icon name="check" size={16} color={colors.blue} strokeWidth={2.5} /> : null}
              </Pressable>
            );
          })}
          <T variant="small" color={colors.muted} style={styles.note}>
            More languages coming soon.
          </T>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 13,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  menu: {
    position: "absolute",
    width: MENU_WIDTH,
    padding: 6,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    shadowColor: colors.ink,
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  menuLabel: { paddingHorizontal: 10, paddingTop: 8, paddingBottom: 6 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 11,
    borderRadius: radius.sm,
  },
  note: { paddingHorizontal: 10, paddingTop: 8, paddingBottom: 6 },
});
