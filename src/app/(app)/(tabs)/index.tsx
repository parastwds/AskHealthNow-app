import { router, type Href } from "expo-router";
import { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type ScrollViewInstance,
} from "react-native";

import { AppHeader } from "@/components/app-header";
import { AssistantBubble, TypingBubble, UserBubble } from "@/components/chat-message";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-data";
import { Button, IconTile, T, type IconTone } from "@/components/ui";
import { useChats } from "@/lib/chats";
import { USE_DEMO_DATA } from "@/lib/services";
import { useSession } from "@/lib/session";
import { firstName } from "@/lib/validation";
import { colors, fonts, gutter, radius } from "@/theme/tokens";

const QUICK_ACTIONS: { title: string; body: string; icon: IconName; tone: IconTone; href: Href }[] = [
  { title: "Find a doctor", body: "Book a visit", icon: "stethoscope", tone: "blue", href: "/doctors" },
  { title: "Diagnostic labs", body: "Compare tests", icon: "flask-conical", tone: "green", href: "/labs" },
  { title: "Medical stores", body: "Find medicines", icon: "store", tone: "green", href: "/stores" },
  { title: "Ambulance", body: "Call now", icon: "ambulance", tone: "red", href: "/ambulance" },
];

const STARTERS = ["I have a headache", "Explain my blood report", "Which doctor should I see?"];

// When the assistant ends on a question, offer answers; otherwise a next step.
const ANSWERS: { label: string; icon: IconName; color: string }[] = [
  { label: "Yes, please", icon: "check", color: colors.greenDeep },
  { label: "Not now", icon: "x", color: colors.red },
  { label: "Show possible reasons", icon: "info", color: colors.blue },
];
const FOLLOW_UPS: typeof ANSWERS = [
  { label: "Show possible reasons", icon: "info", color: colors.blue },
  { label: "Which doctor should I see?", icon: "stethoscope", color: colors.blue },
];

export default function Home() {
  const { session } = useSession();
  const { active, isTyping, sendError, draft, setDraft, send, retry, rate } = useChats();
  const scrollRef = useRef<ScrollViewInstance>(null);

  const messages = active?.messages ?? [];
  const last = messages.at(-1);
  const replies = last?.role === "assistant" && !isTyping ? (/\?\W*$/.test(last.text) ? ANSWERS : FOLLOW_UPS) : [];

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.canvas }} behavior="padding">
      <AppHeader />
      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={styles.thread}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        onContentSizeChange={() => messages.length > 0 && scrollRef.current?.scrollToEnd({ animated: true })}
      >
        <AssistantBubble
          text={`Hello ${firstName(session?.user.fullName)}! 👋\nI’m your AI health assistant. How can I help you with your health today?`}
        />

        {messages.length === 0 ? (
          <>
            <View style={styles.starters}>
              {STARTERS.map((text) => (
                <Suggestion key={text} label={text} onPress={() => send(text)} />
              ))}
            </View>
            <View style={styles.grid}>
              {QUICK_ACTIONS.map((action) => (
                <Pressable
                  key={action.title}
                  accessibilityRole="button"
                  accessibilityLabel={`${action.title}. ${action.body}`}
                  onPress={() => router.navigate(action.href)}
                  style={({ pressed }) => [styles.action, pressed && { backgroundColor: colors.blueTint }]}
                >
                  <IconTile icon={action.icon} tone={action.tone} size={40} />
                  <View style={{ flex: 1 }}>
                    <T variant="smallStrong">{action.title}</T>
                    <T variant="tiny" color={colors.muted}>
                      {action.body}
                    </T>
                  </View>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}

        {messages.map((message) =>
          message.role === "user" ? (
            <UserBubble key={message.id} message={message} user={session?.user} />
          ) : (
            <AssistantBubble
              key={message.id}
              text={message.text}
              at={message.at}
              rating={message.rating}
              onRate={(rating) => rate(message.id, rating)}
            />
          )
        )}

        {isTyping ? <TypingBubble /> : null}

        {last?.failed && !isTyping ? (
          <View style={styles.failure}>
            <T variant="small" color={colors.muted} style={{ flex: 1 }}>
              {sendError ?? "This message wasn’t answered."}
            </T>
            <Button compact tone="secondary" label="Try again" onPress={retry} />
          </View>
        ) : null}

        {replies.length > 0 ? (
          <View style={styles.starters}>
            {replies.map((r) => (
              <Suggestion key={r.label} label={r.label} icon={r.icon} color={r.color} onPress={() => send(r.label)} />
            ))}
          </View>
        ) : null}
      </ScrollView>

      <Composer value={draft} onChangeText={setDraft} onSend={() => send(draft)} busy={isTyping} />
    </KeyboardAvoidingView>
  );
}

function Suggestion({
  label,
  icon,
  color,
  onPress,
}: {
  label: string;
  icon?: IconName;
  color?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.suggestion, pressed && { backgroundColor: colors.blueTint }]}
    >
      {icon && color ? <Icon name={icon} size={16} color={color} strokeWidth={2.5} /> : null}
      <T variant="smallStrong">{label}</T>
    </Pressable>
  );
}

function Composer({
  value,
  onChangeText,
  onSend,
  busy,
}: {
  value: string;
  onChangeText: (v: string) => void;
  onSend: () => void;
  busy: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const canSend = value.trim().length > 0 && !busy;
  return (
    <View style={styles.composerWrap}>
      <View style={[styles.composer, focused && { borderColor: colors.blue }]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Type your message…"
          placeholderTextColor={colors.faint}
          accessibilityLabel="Message"
          multiline
          maxLength={2000}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, Platform.OS === "web" && ({ outlineStyle: "none" } as object)]}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          accessibilityState={{ disabled: !canSend }}
          disabled={!canSend}
          onPress={onSend}
          style={({ pressed }) => [styles.send, !canSend && { opacity: 0.45 }, pressed && { backgroundColor: colors.blueDeep }]}
        >
          <Icon name="send" size={19} color={colors.white} />
        </Pressable>
      </View>
      <T variant="tiny" color={colors.muted} style={{ textAlign: "center" }}>
        {USE_DEMO_DATA ? "Demo replies for now. Not medical advice." : "General information only, not medical advice."}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  thread: { paddingHorizontal: gutter, paddingTop: 16, paddingBottom: 16, gap: 14 },
  starters: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  suggestion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 6 },
  action: {
    flexBasis: "47%",
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  failure: { flexDirection: "row", alignItems: "center", gap: 12 },
  composerWrap: { paddingHorizontal: gutter, paddingTop: 8, paddingBottom: 8, gap: 6 },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  input: {
    flex: 1,
    maxHeight: 120,
    paddingTop: 10,
    paddingBottom: 10,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 21,
    color: colors.ink,
  },
  send: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
});
