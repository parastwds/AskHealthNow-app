import { Image } from "expo-image";
import { router } from "expo-router";
import { useState, type ReactNode, type Ref } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputInstance,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-data";
import { initials } from "@/lib/validation";
import { colors, fonts, gutter, radius, type } from "@/theme/tokens";

type Variant = keyof typeof type;

// On web the field's own border shows focus, so drop the browser's focus ring.
// react-native-web accepts outlineStyle "none"; RN's native types only list solid/dotted/dashed.
const WEB_NO_OUTLINE = { outlineStyle: "none" } as unknown as TextStyle;

export function T({
  variant = "body",
  color = colors.ink,
  style,
  ...rest
}: TextProps & { variant?: Variant; color?: string }) {
  return <Text {...rest} style={[type[variant] as TextStyle, { color }, style]} />;
}

const BUTTON_TONES = {
  primary: { bg: colors.blue, pressed: colors.blueDeep, fg: colors.white, border: colors.blue },
  green: { bg: colors.greenDeep, pressed: "#086A24", fg: colors.white, border: colors.greenDeep },
  secondary: { bg: colors.card, pressed: colors.blueTint, fg: colors.blue, border: colors.line },
  danger: { bg: colors.redTint, pressed: "#FADADD", fg: colors.red, border: colors.redTint },
} as const;

export function Button({
  label,
  onPress,
  tone = "primary",
  icon,
  loading,
  disabled,
  compact,
  style,
}: {
  label: string;
  onPress: () => void;
  tone?: keyof typeof BUTTON_TONES;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = BUTTON_TONES[tone];
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        compact && styles.buttonCompact,
        { backgroundColor: pressed ? t.pressed : t.bg, borderColor: t.border },
        inactive && { opacity: 0.55 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={t.fg} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={compact ? 16 : 19} color={t.fg} /> : null}
          <T variant={compact ? "smallStrong" : "label"} color={t.fg}>
            {label}
          </T>
        </>
      )}
    </Pressable>
  );
}

export function IconButton({
  icon,
  onPress,
  label,
  badge,
  color = colors.ink,
}: {
  icon: IconName;
  onPress: () => void;
  label: string;
  badge?: number;
  color?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={badge ? `${label}, ${badge} new` : label}
      onPress={onPress}
      style={({ pressed }) => [styles.iconButton, pressed && { backgroundColor: colors.blueTint }]}
    >
      <Icon name={icon} size={23} color={color} />
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge > 9 ? "9+" : badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

// Header for screens pushed on top of the tabs.
export function ScreenHeader({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View style={styles.screenHeader}>
      <IconButton
        icon="arrow-left"
        label="Back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
      />
      <T variant="heading" accessibilityRole="header" numberOfLines={1} style={{ flex: 1 }}>
        {title}
      </T>
      {right}
    </View>
  );
}

export function Field({
  label,
  icon,
  error,
  hint,
  secure,
  ref,
  multiline,
  ...input
}: TextInputProps & {
  label: string;
  icon?: IconName;
  error?: string;
  hint?: string;
  secure?: boolean;
  ref?: Ref<TextInputInstance>;
}) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const borderColor = error ? colors.red : focused ? colors.blue : colors.line;
  return (
    <View style={{ gap: 7 }}>
      <T variant="smallStrong">{label}</T>
      <View style={[styles.field, multiline && styles.fieldMultiline, { borderColor }]}>
        {icon ? <Icon name={icon} size={19} color={focused ? colors.blue : colors.faint} /> : null}
        <TextInput
          {...input}
          ref={ref}
          multiline={multiline}
          accessibilityLabel={label}
          secureTextEntry={secure ? hidden : input.secureTextEntry}
          placeholderTextColor={colors.faint}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
          style={[styles.input, multiline && styles.inputMultiline, Platform.OS === "web" && WEB_NO_OUTLINE]}
        />
        {secure ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
            onPress={() => setHidden((h) => !h)}
            hitSlop={12}
          >
            <Icon name={hidden ? "eye" : "eye-off"} size={19} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <T variant="small" color={colors.red}>
          {error}
        </T>
      ) : hint ? (
        <T variant="small" color={colors.muted}>
          {hint}
        </T>
      ) : null}
    </View>
  );
}

export function SearchField({
  value,
  onChangeText,
  placeholder,
}: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
}) {
  return (
    <View style={styles.search}>
      <Icon name="search" size={19} color={colors.faint} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.faint}
        accessibilityLabel={placeholder}
        autoCorrect={false}
        returnKeyType="search"
        style={[styles.input, { paddingVertical: 11 }, Platform.OS === "web" && WEB_NO_OUTLINE]}
      />
      {value ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => onChangeText("")} hitSlop={12}>
          <Icon name="x" size={18} color={colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

// Pill used for single-choice options and filters.
export function Chip({
  label,
  selected,
  onPress,
  disabled,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled: !!disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.chipOn,
        disabled && { opacity: 0.4 },
        pressed && { opacity: 0.75 },
      ]}
    >
      <T variant="smallStrong" color={selected ? colors.blueDeep : colors.ink}>
        {label}
      </T>
    </Pressable>
  );
}

const BANNER_TONES = {
  error: { bg: colors.redTint, fg: colors.red, icon: "circle-alert" },
  info: { bg: colors.blueTint, fg: colors.blueDeep, icon: "info" },
  success: { bg: colors.greenTint, fg: colors.greenDeep, icon: "check" },
} as const;

export function Banner({ message, tone = "error" }: { message: string; tone?: keyof typeof BANNER_TONES }) {
  const t = BANNER_TONES[tone];
  return (
    <View accessibilityRole="alert" style={[styles.banner, { backgroundColor: t.bg }]}>
      <Icon name={t.icon} size={19} color={t.fg} />
      <T variant="small" color={t.fg} style={{ flex: 1 }}>
        {message}
      </T>
    </View>
  );
}

const TAG_TONES = {
  blue: { bg: colors.blueTint, fg: colors.blueDeep },
  green: { bg: colors.greenTint, fg: colors.greenDeep },
  amber: { bg: colors.amberTint, fg: colors.amber },
  red: { bg: colors.redTint, fg: colors.red },
  grey: { bg: "#EDF1F8", fg: colors.muted },
} as const;
export type TagTone = keyof typeof TAG_TONES;

export function Tag({ label, tone = "blue" }: { label: string; tone?: TagTone }) {
  return (
    <View style={[styles.tag, { backgroundColor: TAG_TONES[tone].bg }]}>
      <T variant="tiny" color={TAG_TONES[tone].fg}>
        {label}
      </T>
    </View>
  );
}

const ICON_TILE_TONES = {
  blue: { bg: colors.blueTint, fg: colors.blue },
  green: { bg: colors.greenTint, fg: colors.greenDeep },
  red: { bg: colors.redTint, fg: colors.red },
} as const;
export type IconTone = keyof typeof ICON_TILE_TONES;

export function IconTile({ icon, tone = "blue", size = 44 }: { icon: IconName; tone?: IconTone; size?: number }) {
  const t = ICON_TILE_TONES[tone];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: t.bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name={icon} size={size * 0.5} color={t.fg} />
    </View>
  );
}

// The API fills avatar with a random stock photo URL when none was uploaded;
// initials are better than a stranger's face.
export function Avatar({ name, uri, size = 44 }: { name?: string; uri?: string; size?: number }) {
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (uri && !uri.includes("pravatar.cc")) {
    return <Image source={{ uri }} style={shape} contentFit="cover" accessibilityLabel={name} />;
  }
  return (
    <View style={[shape, { backgroundColor: colors.bubble, alignItems: "center", justifyContent: "center" }]}>
      <Text style={{ fontFamily: fonts.bold, fontSize: size * 0.36, color: colors.navy }}>{initials(name)}</Text>
    </View>
  );
}

export function Row({
  icon,
  tone,
  title,
  subtitle,
  onPress,
  last,
}: {
  icon: IconName;
  tone?: IconTone;
  title: string;
  subtitle?: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      onPress={onPress}
      style={({ pressed }) => [styles.row, !last && styles.rowDivider, pressed && { backgroundColor: colors.canvas }]}
    >
      <IconTile icon={icon} tone={tone} size={40} />
      <View style={{ flex: 1 }}>
        <T variant="label">{title}</T>
        {subtitle ? (
          <T variant="small" color={colors.muted}>
            {subtitle}
          </T>
        ) : null}
      </View>
      <Icon name="chevron-right" size={20} color={colors.faint} />
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Loading({ label }: { label: string }) {
  return (
    <View style={styles.state} accessibilityLabel={label}>
      <ActivityIndicator color={colors.blue} />
      <T variant="small" color={colors.muted}>
        {label}
      </T>
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: IconName;
  title: string;
  body: string;
  action?: { label: string; onPress: () => void };
}) {
  return (
    <View style={styles.state}>
      <IconTile icon={icon} size={60} />
      <T variant="heading" style={{ textAlign: "center", marginTop: 4 }}>
        {title}
      </T>
      <T variant="small" color={colors.muted} style={{ textAlign: "center", maxWidth: 290 }}>
        {body}
      </T>
      {action ? <Button compact label={action.label} onPress={action.onPress} style={{ marginTop: 8 }} /> : null}
    </View>
  );
}

export function Progress({ step, total }: { step: number; total: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 5 }} accessibilityLabel={`Step ${step} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < step ? colors.blue : colors.line }} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonCompact: { minHeight: 44, paddingHorizontal: 16 },
  iconButton: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  badge: {
    position: "absolute",
    top: 4,
    right: 3,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.red,
    borderWidth: 1.5,
    borderColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontFamily: fonts.bold, fontSize: 10, lineHeight: 12, color: colors.white },
  screenHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  field: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1.5,
    backgroundColor: colors.card,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  fieldMultiline: { alignItems: "flex-start", paddingVertical: 4 },
  input: { flex: 1, fontFamily: fonts.regular, fontSize: 16, color: colors.ink, paddingVertical: 13 },
  inputMultiline: { minHeight: 88, textAlignVertical: "top", paddingTop: 10 },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  chip: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 15,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  chipOn: { backgroundColor: colors.blueTint, borderColor: colors.blue },
  banner: { flexDirection: "row", gap: 10, padding: 14, borderRadius: radius.md },
  tag: { alignSelf: "flex-start", paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.pill },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.line },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: "hidden",
  },
  state: { alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 56, paddingHorizontal: gutter },
});
