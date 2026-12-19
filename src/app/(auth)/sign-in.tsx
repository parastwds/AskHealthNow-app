import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  type TextInputInstance,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { LogoMark } from "@/components/brand";
import { Banner, Button, Field, IconButton, T } from "@/components/ui";
import { ApiError, authApi } from "@/lib/api";
import { useSession } from "@/lib/session";
import { isEmail } from "@/lib/validation";
import { colors } from "@/theme/tokens";

export default function SignIn() {
  const { signIn } = useSession();
  const passwordRef = useRef<TextInputInstance>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    const next: typeof errors = {};
    if (!isEmail(email)) next.email = "Enter a valid email address.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      const { token, user } = await authApi.login(email.trim().toLowerCase(), password);
      await signIn({ token, user });
      // The auth guard swaps this stack for the signed-in app.
    } catch (error) {
      setFormError(error instanceof ApiError ? friendly(error.message) : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
          <View style={styles.nav}>
            <IconButton icon="arrow-left" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace("/welcome"))} />
          </View>

          <View style={styles.body}>
            <View style={styles.heading}>
              <LogoMark height={56} />
              <T variant="hero" accessibilityRole="header">
                Welcome back
              </T>
              <T color={colors.muted}>Sign in to see your chats and visits.</T>
            </View>

            <View style={{ gap: 18 }}>
              {formError ? <Banner message={formError} /> : null}
              <Field
                label="Email"
                icon="mail"
                value={email}
                onChangeText={(v) => {
                  setEmail(v);
                  if (errors.email) setErrors((e) => ({ ...e, email: undefined }));
                }}
                error={errors.email}
                placeholder="you@example.com"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                submitBehavior="submit"
              />
              <Field
                ref={passwordRef}
                label="Password"
                icon="lock"
                secure
                value={password}
                onChangeText={(v) => {
                  setPassword(v);
                  if (errors.password) setErrors((e) => ({ ...e, password: undefined }));
                }}
                error={errors.password}
                placeholder="Your password"
                autoCapitalize="none"
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={submit}
              />
            </View>

            <View style={{ height: 28 }} />

            <View style={{ gap: 18 }}>
              <Button label="Sign in" onPress={submit} loading={submitting} />
              <Pressable accessibilityRole="link" onPress={() => router.replace("/sign-up")} hitSlop={12}>
                <T variant="small" color={colors.muted} style={{ textAlign: "center" }}>
                  New to AskHealthNow?{" "}
                  <T variant="smallStrong" color={colors.blue}>
                    Create an account
                  </T>
                </T>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Backend messages are terse ("User not exists"); make the common ones friendlier.
function friendly(message: string) {
  if (/not exists|invalid credentials/i.test(message)) return "That email and password don’t match an account.";
  return message;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  nav: { flexDirection: "row", paddingHorizontal: 10, paddingTop: 4 },
  body: { flex: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
  heading: { gap: 8, marginBottom: 28 },
});
