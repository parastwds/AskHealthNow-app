import * as SecureStore from "expo-secure-store";
import { createContext, use, useCallback, useEffect, useState, type PropsWithChildren } from "react";
import { Platform } from "react-native";

import { ApiError, authApi, type User } from "@/lib/api";

const STORAGE_KEY = "ahn.session";

type Session = { token: string; user: User };

type SessionContextValue = {
  session: Session | null;
  isLoading: boolean;
  signIn: (session: Session) => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (user: User) => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

// SecureStore on iOS/Android; it is not available on web, so fall back to localStorage there.
const storage = {
  async get(): Promise<string | null> {
    if (Platform.OS === "web") return globalThis.localStorage?.getItem(STORAGE_KEY) ?? null;
    return SecureStore.getItemAsync(STORAGE_KEY);
  },
  async set(value: string | null): Promise<void> {
    if (Platform.OS === "web") {
      if (value === null) globalThis.localStorage?.removeItem(STORAGE_KEY);
      else globalThis.localStorage?.setItem(STORAGE_KEY, value);
      return;
    }
    if (value === null) await SecureStore.deleteItemAsync(STORAGE_KEY);
    else await SecureStore.setItemAsync(STORAGE_KEY, value);
  },
};

export function useSession() {
  const value = use(SessionContext);
  if (!value) throw new Error("useSession must be used inside <SessionProvider>");
  return value;
}

export function SessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore a saved session, then confirm the token is still valid.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await storage.get();
        if (!raw) return;
        const saved = JSON.parse(raw) as Session;
        if (cancelled) return;
        // Open with the saved session right away; the check below runs behind it.
        setSession(saved);
        setIsLoading(false);
        try {
          const { user } = await authApi.profile(saved.token);
          if (!cancelled) setSession({ token: saved.token, user });
        } catch (error) {
          // Expired or revoked token: drop it. Network errors keep the cached session.
          if (error instanceof ApiError && error.status === 401) {
            await storage.set(null);
            if (!cancelled) setSession(null);
          }
        }
      } catch {
        await storage.set(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (next: Session) => {
    await storage.set(JSON.stringify(next));
    setSession(next);
  }, []);

  const updateUser = useCallback(
    async (user: User) => {
      if (!session) return;
      const next = { token: session.token, user };
      setSession(next);
      await storage.set(JSON.stringify(next));
    },
    [session]
  );

  const signOut = useCallback(async () => {
    const token = session?.token;
    await storage.set(null);
    setSession(null);
    if (token) authApi.logout(token).catch(() => {});
  }, [session?.token]);

  return <SessionContext value={{ session, isLoading, signIn, signOut, updateUser }}>{children}</SessionContext>;
}
