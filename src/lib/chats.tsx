import { createContext, use, useEffect, useState, type PropsWithChildren } from "react";

import { ApiError } from "@/lib/api";
import { aiApi } from "@/lib/services";
import { readJson, writeJson } from "@/lib/storage";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  at: number;
  failed?: boolean;
  rating?: "up" | "down";
};
export type Chat = { id: string; title: string; messages: ChatMessage[]; updatedAt: number };

type ChatContextValue = {
  chats: Chat[]; // newest first
  active: Chat | null;
  isTyping: boolean;
  sendError: string | null;
  draft: string;
  setDraft: (text: string) => void;
  send: (text: string) => void;
  retry: () => void;
  newChat: () => void;
  openChat: (id: string) => void;
  deleteChat: (id: string) => void;
  rate: (messageId: string, rating: "up" | "down") => void;
};

const ChatContext = createContext<ChatContextValue | null>(null);

export function useChats() {
  const value = use(ChatContext);
  if (!value) throw new Error("useChats must be used inside <ChatProvider>");
  return value;
}

let counter = 0;
const newId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`;

// /ai/chat takes one message and keeps no history, so send recent turns with it.
function withContext(history: ChatMessage[], text: string): string {
  const recent = history.filter((m) => !m.failed).slice(-8);
  if (recent.length === 0) return text;
  const lines = recent.map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.text}`);
  return `Conversation so far:\n${lines.join("\n")}\n\nUser's new message: ${text}`;
}

export function ChatProvider({ userId, children }: PropsWithChildren<{ userId: string }>) {
  const storageKey = `chats-${userId}`;
  const [chats, setChats] = useState<Chat[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [typingIn, setTypingIn] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    let cancelled = false;
    readJson<Chat[]>(storageKey).then((saved) => {
      if (cancelled) return;
      if (Array.isArray(saved)) setChats(saved);
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  useEffect(() => {
    if (loaded) writeJson(storageKey, chats).catch(() => {});
  }, [chats, loaded, storageKey]);

  const active = chats.find((c) => c.id === activeId) ?? null;

  const edit = (chatId: string, change: (messages: ChatMessage[]) => ChatMessage[]) =>
    setChats((all) => all.map((c) => (c.id === chatId ? { ...c, messages: change(c.messages) } : c)));

  const request = async (chatId: string, history: ChatMessage[], message: ChatMessage) => {
    setTypingIn(chatId);
    setSendError(null);
    try {
      const text = await aiApi.chat(withContext(history, message.text));
      const reply: ChatMessage = { id: newId(), role: "assistant", text: text.trim(), at: Date.now() };
      edit(chatId, (messages) => [...messages, reply]);
    } catch (error) {
      edit(chatId, (messages) => messages.map((m) => (m.id === message.id ? { ...m, failed: true } : m)));
      const offline = error instanceof ApiError && error.status === 0;
      setSendError(
        offline
          ? "You appear to be offline. Your message is saved here."
          : "The assistant can’t reply right now. Your message is saved here."
      );
    } finally {
      setTypingIn((current) => (current === chatId ? null : current));
    }
  };

  const send = (text: string) => {
    const clean = text.trim();
    if (!clean || typingIn) return;
    const message: ChatMessage = { id: newId(), role: "user", text: clean, at: Date.now() };
    const history = active?.messages ?? [];
    const chatId = active?.id ?? newId();
    setChats((all) => {
      const current = all.find((c) => c.id === chatId);
      const next: Chat = current
        ? { ...current, messages: [...current.messages, message], updatedAt: message.at }
        : { id: chatId, title: clean.replace(/\s+/g, " ").slice(0, 60), messages: [message], updatedAt: message.at };
      return [next, ...all.filter((c) => c.id !== chatId)];
    });
    setActiveId(chatId);
    setDraft("");
    request(chatId, history, message);
  };

  const retry = () => {
    const message = active?.messages.at(-1);
    if (!active || !message?.failed || typingIn) return;
    edit(active.id, (messages) => messages.map((m) => (m.id === message.id ? { ...m, failed: false } : m)));
    request(active.id, active.messages.slice(0, -1), message);
  };

  const openChat = (id: string | null) => {
    setActiveId(id);
    setSendError(null);
    setDraft("");
  };

  return (
    <ChatContext
      value={{
        chats,
        active,
        isTyping: !!typingIn && typingIn === activeId,
        sendError,
        draft,
        setDraft,
        send,
        retry,
        newChat: () => openChat(null),
        openChat,
        deleteChat: (id) => {
          setChats((all) => all.filter((c) => c.id !== id));
          if (id === activeId) openChat(null);
        },
        rate: (messageId, rating) =>
          active &&
          edit(active.id, (messages) =>
            messages.map((m) => (m.id === messageId ? { ...m, rating: m.rating === rating ? undefined : rating } : m))
          ),
      }}
    >
      {children}
    </ChatContext>
  );
}
