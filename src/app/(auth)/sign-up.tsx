import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useRef, useState, type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
  type TextInputInstance,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-data";
import { Banner, Button, Chip, Field, IconButton, IconTile, Progress, T } from "@/components/ui";
import { ApiError, authApi, type SignupPayload } from "@/lib/api";
import { useSession } from "@/lib/session";
import { BLOOD_GROUPS, isEmail, maskDob, parseDob } from "@/lib/validation";
import { colors, radius } from "@/theme/tokens";

type Role = "patient" | "doctor";
type Gender = "female" | "male" | "other";

const GENDERS: [Gender, string][] = [
  ["female", "Female"],
  ["male", "Male"],
  ["other", "Other"],
];
const SPECIALTIES = ["General physician", "Cardiology", "Dermatology", "Pediatrics", "Orthopedics", "Neurology", "Gynecology", "Psychiatry"];
const MIN_PASSWORD = 8;

type Form = {
  role: Role;
  fullName: string;
  email: string;
  password: string;
  phone: string;
  dob: string;
  gender: Gender | null;
  bloodGroup: string | null;
  occupation: string;
  specialization: string;
  experience: string;
  licenseNumber: string;
};
type Errors = Partial<Record<keyof Form, string>>;

const HEADINGS: Record<number, string> = {
  1: "Who’s joining?",
  2: "A little about you",
  3: "Your practice",
};

export default function SignUp() {
  const { signIn } = useSession();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  const [step, setStep] = useState(1);
  const [form, setForm] = useState<Form>({
    role: "patient",
    fullName: "",
    email: "",
    password: "",
    phone: "",
    dob: "",
    gender: null,
    bloodGroup: null,
    occupation: "",
    specialization: "",
    experience: "",
    licenseNumber: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const totalSteps = form.role === "doctor" ? 3 : 2;
  const isLastStep = step === totalSteps;

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = (s: number): Errors => {
    const e: Errors = {};
    if (s === 1) {
      if (form.fullName.trim().length < 2) e.fullName = "Enter your full name.";
      if (!isEmail(form.email)) e.email = "Enter a valid email address.";
      if (form.password.length < MIN_PASSWORD) e.password = `Use at least ${MIN_PASSWORD} characters.`;
    }
    if (s === 2) {
      if (form.phone.replace(/\D/g, "").length < 7) e.phone = "Enter a valid phone number.";
      if (!parseDob(form.dob)) e.dob = "Enter a real date as DD / MM / YYYY.";
      if (!form.gender) e.gender = "Choose one.";
      if (!form.bloodGroup) e.bloodGroup = "Choose your blood group.";
      if (!form.occupation.trim()) e.occupation = "Tell us what you do.";
    }
    if (s === 3) {
      if (!form.specialization.trim()) e.specialization = "Add your specialization.";
      const years = Number(form.experience);
      if (!form.experience || !Number.isInteger(years) || years < 0 || years > 70) e.experience = "Enter whole years, 0–70.";
      if (!form.licenseNumber.trim()) e.licenseNumber = "Enter your license number.";
    }
    return e;
  };

  const next = async () => {
    const stepErrors = validate(step);
    setErrors(stepErrors);
    setFormError(null);
    if (Object.keys(stepErrors).length) return;
    if (!isLastStep) {
      setStep(step + 1);
      scrollRef.current?.scrollTo({ y: 0, animated: false });
      return;
    }
    await submit();
  };

  const submit = async () => {
    const payload: SignupPayload = {
      role: form.role,
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      phone: form.phone.trim(),
      dob: parseDob(form.dob)!,
      gender: form.gender!,
      bloodGroup: form.bloodGroup!,
      occupation: form.occupation.trim(),
      ...(form.role === "doctor"
        ? {
            specialization: form.specialization.trim(),
            experience: Number(form.experience),
            licenseNumber: form.licenseNumber.trim(),
          }
        : {}),
    };

    setSubmitting(true);
    try {
      const { token, user } = await authApi.signup(payload);
      await signIn({ token, user });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
      if (/already exists/i.test(message)) {
        setStep(1);
        setErrors({ email: "An account with this email already exists. Sign in instead?" });
      } else {
        setFormError(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const back = () => {
    setErrors({});
    setFormError(null);
    if (step > 1) setStep(step - 1);
    else if (router.canGoBack()) router.back();
    else router.replace("/welcome");
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <View style={styles.nav}>
        <IconButton icon="arrow-left" label={step > 1 ? "Previous step" : "Back"} onPress={back} />
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="label">Create account</T>
          <T variant="tiny" color={colors.muted}>
            Step {step} of {totalSteps}
          </T>
        </View>
        <Pressable accessibilityRole="link" onPress={() => router.replace("/sign-in")} hitSlop={10}>
          <T variant="smallStrong" color={colors.blue}>
            Sign in
          </T>
        </Pressable>
      </View>
      <View style={{ paddingHorizontal: 20 }}>
        <Progress step={step} total={totalSteps} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={styles.body}>
          <T variant="title" accessibilityRole="header">
            {HEADINGS[step]}
          </T>

          {formError ? <Banner message={formError} /> : null}

          {step === 1 ? (
            <>
              <View style={{ flexDirection: "row", gap: 10 }} accessibilityRole="radiogroup">
                <RoleCard
                  icon="user"
                  title="Patient"
                  body="Check symptoms, book visits, keep records."
                  selected={form.role === "patient"}
                  onPress={() => set("role", "patient")}
                />
                <RoleCard
                  icon="stethoscope"
                  title="Doctor"
                  body="Consult, prescribe and manage patients."
                  selected={form.role === "doctor"}
                  onPress={() => set("role", "doctor")}
                />
              </View>
              <Field
                label="Full name"
                icon="user"
                value={form.fullName}
                onChangeText={(v) => set("fullName", v)}
                error={errors.fullName}
                placeholder={form.role === "doctor" ? "Dr. Sarah Johnson" : "Aarav Sharma"}
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                submitBehavior="submit"
              />
              <Field
                ref={emailRef}
                label="Email"
                icon="mail"
                value={form.email}
                onChangeText={(v) => set("email", v)}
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
                value={form.password}
                onChangeText={(v) => set("password", v)}
                error={errors.password}
                hint={`At least ${MIN_PASSWORD} characters.`}
                placeholder="Create a password"
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="next"
                onSubmitEditing={next}
              />
            </>
          ) : null}

          {step === 2 ? (
            <>
              <Field
                label="Phone"
                icon="phone"
                value={form.phone}
                onChangeText={(v) => set("phone", v.replace(/[^\d+\s-]/g, ""))}
                error={errors.phone}
                placeholder="+91 98765 43210"
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
              />
              <Field
                label="Date of birth"
                icon="calendar"
                value={form.dob}
                onChangeText={(v) => set("dob", maskDob(v))}
                error={errors.dob}
                placeholder="DD / MM / YYYY"
                keyboardType="number-pad"
                autoComplete="birthdate-full"
                maxLength={14}
              />
              <Group label="Gender" error={errors.gender}>
                {GENDERS.map(([value, label]) => (
                  <Chip key={value} label={label} selected={form.gender === value} onPress={() => set("gender", value)} />
                ))}
              </Group>
              <Group label="Blood group" error={errors.bloodGroup}>
                {BLOOD_GROUPS.map((g) => (
                  <Chip key={g} label={g} selected={form.bloodGroup === g} onPress={() => set("bloodGroup", g)} />
                ))}
              </Group>
              <Field
                label="Occupation"
                icon="briefcase-business"
                value={form.occupation}
                onChangeText={(v) => set("occupation", v)}
                error={errors.occupation}
                placeholder={form.role === "doctor" ? "Physician" : "Software engineer"}
                returnKeyType={isLastStep ? "go" : "next"}
                onSubmitEditing={next}
              />
            </>
          ) : null}

          {step === 3 ? (
            <>
              <Group label="Specialization" error={errors.specialization}>
                {SPECIALTIES.map((s) => (
                  <Chip key={s} label={s} selected={form.specialization === s} onPress={() => set("specialization", s)} />
                ))}
              </Group>
              <Field
                label="Or type it"
                icon="stethoscope"
                value={SPECIALTIES.includes(form.specialization) ? "" : form.specialization}
                onChangeText={(v) => set("specialization", v)}
                placeholder="e.g. Endocrinology"
              />
              <Field
                label="Years of experience"
                icon="briefcase-business"
                value={form.experience}
                onChangeText={(v) => set("experience", v.replace(/\D/g, "").slice(0, 2))}
                error={errors.experience}
                placeholder="12"
                keyboardType="number-pad"
              />
              <Field
                label="Medical license number"
                icon="shield-check"
                value={form.licenseNumber}
                onChangeText={(v) => set("licenseNumber", v)}
                error={errors.licenseNumber}
                hint="We verify this before your profile goes live."
                placeholder="NY-448210"
                autoCapitalize="characters"
                returnKeyType="go"
                onSubmitEditing={next}
              />
            </>
          ) : null}

          <Button label={isLastStep ? "Create account" : "Continue"} onPress={next} loading={submitting} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function RoleCard({
  icon,
  title,
  body,
  selected,
  onPress,
}: {
  icon: IconName;
  title: string;
  body: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${title}: ${body}`}
      onPress={onPress}
      style={({ pressed }) => [styles.role, selected && styles.roleOn, pressed && { opacity: 0.85 }]}
    >
      <IconTile icon={icon} size={42} />
      {selected ? (
        <View style={styles.roleCheck}>
          <Icon name="check" size={13} color={colors.white} strokeWidth={3} />
        </View>
      ) : null}
      <T variant="label" style={{ marginTop: 6 }}>
        {title}
      </T>
      <T variant="small" color={colors.muted}>
        {body}
      </T>
    </Pressable>
  );
}

function Group({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <T variant="smallStrong">{label}</T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }} accessibilityRole="radiogroup">
        {children}
      </View>
      {error ? (
        <T variant="small" color={colors.red}>
          {error}
        </T>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  nav: { flexDirection: "row", alignItems: "center", gap: 6, paddingLeft: 8, paddingRight: 20, paddingTop: 4, paddingBottom: 10 },
  body: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 24, gap: 18 },
  role: {
    flex: 1,
    gap: 3,
    padding: 14,
    borderRadius: radius.lg,
    // Same border width in both states so selecting doesn't shift the layout.
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  roleOn: { backgroundColor: colors.canvas, borderColor: colors.blue },
  roleCheck: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
});
