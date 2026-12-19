import { Pressable, Share, StyleSheet, Text, View } from "react-native";

import { AssistantAvatar } from "@/components/brand";
import { Icon } from "@/components/icon";
import { Avatar, T } from "@/components/ui";
import type { ChatMessage } from "@/lib/chats";
import { clockTime } from "@/lib/format";
import type { User } from "@/lib/api";
import { colors, fonts, radius } from "@/theme/tokens";

export function AssistantBubble({
  text,
  at,
  rating,
  onRate,
}: {
  text: string;
  at?: number;
  rating?: "up" | "down";
  onRate?: (rating: "up" | "down") => void;
}) {
  return (
    <View style={styles.assistantRow}>
      <AssistantAvatar size={36} />
      <View style={[styles.bubble, styles.assistant]}>
        <RichText text={text} />
        {onRate && at ? (
          <View style={styles.meta}>
            <T variant="tiny" color={colors.muted} style={{ flex: 1 }}>
              {clockTime(at)}
            </T>
            <MetaButton icon="thumbs-up" label="Helpful" on={rating === "up"} onPress={() => onRate("up")} />
            <MetaButton icon="thumbs-down" label="Not helpful" on={rating === "down"} onPress={() => onRate("down")} />
            <MetaButton icon="share" label="Share reply" onPress={() => Share.share({ message: text }).catch(() => {})} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

function MetaButton({
  icon,
  label,
  on,
  onPress,
}: {
  icon: "thumbs-up" | "thumbs-down" | "share";
  label: string;
  on?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!on }}
      onPress={onPress}
      hitSlop={{ top: 12, bottom: 12, left: 5, right: 5 }}
      style={styles.metaButton}
    >
      <Icon name={icon} size={16} color={on ? colors.blue : colors.muted} fill={on ? colors.bubble : "none"} />
    </Pressable>
  );
}

export function UserBubble({ message, user }: { message: ChatMessage; user?: User }) {
  return (
    <View style={styles.userRow}>
      <View style={[styles.bubble, styles.user, message.failed && styles.failed]}>
        <T selectable>{message.text}</T>
        <T variant="tiny" color={message.failed ? colors.red : colors.muted} style={{ textAlign: "right", marginTop: 4 }}>
          {message.failed ? "Not answered" : clockTime(message.at)}
        </T>
      </View>
      <Avatar name={user?.fullName} uri={user?.avatar} size={36} />
    </View>
  );
}

export function TypingBubble() {
  return (
    <View style={styles.assistantRow} accessibilityLiveRegion="polite">
      <AssistantAvatar size={36} />
      <View style={[styles.bubble, styles.assistant, { flex: 0 }]}>
        <T variant="small" color={colors.muted}>
          AskHealthNow AI is typing…
        </T>
      </View>
    </View>
  );
}

// The model answers in light Markdown: headings, bullets, numbered steps, bold.
function RichText({ text }: { text: string }) {
  const lines = text.split("\n").filter((line) => line.trim() && !/^\s*-{3,}\s*$/.test(line));
  return (
    <View style={{ gap: 7 }}>
      {lines.map((line, i) => {
        const heading = line.match(/^\s*#{1,6}\s+(.*)$/);
        if (heading) {
          return (
            <T key={i} variant="label">
              {heading[1].replace(/\*\*/g, "")}
            </T>
          );
        }
        const item = line.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)$/);
        if (item) {
          return (
            <View key={i} style={{ flexDirection: "row", gap: 8 }}>
              <T color={colors.blue} style={{ fontFamily: fonts.semibold }}>
                {item[1] ? `${item[1]}.` : "•"}
              </T>
              <Inline text={item[2]} />
            </View>
          );
        }
        return <Inline key={i} text={line.trim()} />;
      })}
    </View>
  );
}

function Inline({ text }: { text: string }) {
  return (
    <T selectable style={{ flexShrink: 1 }}>
      {text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <Text key={i} style={{ fontFamily: fonts.bold }}>
            {part.slice(2, -2)}
          </Text>
        ) : (
          part
        )
      )}
    </T>
  );
}

const styles = StyleSheet.create({
  assistantRow: { flexDirection: "row", gap: 8, alignItems: "flex-start", paddingRight: 24 },
  userRow: { flexDirection: "row", gap: 8, alignItems: "flex-start", justifyContent: "flex-end", paddingLeft: 40 },
  bubble: { borderRadius: radius.lg, paddingHorizontal: 14, paddingVertical: 11, flexShrink: 1 },
  assistant: { flex: 1, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderTopLeftRadius: 6 },
  user: { backgroundColor: colors.bubble, borderTopRightRadius: 6, borderWidth: 1, borderColor: colors.bubble },
  failed: { borderColor: colors.red },
  meta: { flexDirection: "row", alignItems: "center", gap: 14, marginTop: 9 },
  metaButton: { minWidth: 20, alignItems: "center" },
});
