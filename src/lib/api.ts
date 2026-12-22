import Constants from "expo-constants";
import { Platform } from "react-native";

// Backend base URL. Set EXPO_PUBLIC_API_URL to override (e.g. a deployed API).
// In development we reuse the Metro host so a physical device on the same
// network reaches the backend running on the developer's machine.
const BACKEND_PORT = 5050;

function resolveBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, "");

  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  if (host) return `http://${host}:${BACKEND_PORT}/api/v1`;

  // Android emulators reach the host machine through 10.0.2.2
  const fallbackHost = Platform.OS === "android" ? "10.0.2.2" : "localhost";
  return `http://${fallbackHost}:${BACKEND_PORT}/api/v1`;
}

export const API_URL = resolveBaseUrl();

export type Role = "patient" | "doctor" | "admin";

export type User = {
  _id: string;
  fullName: string;
  email: string;
  role: Role;
  avatar?: string;
  phone?: string;
  dob?: string;
  gender?: "male" | "female" | "other";
  bloodGroup?: string;
  occupation?: string;
  specialization?: string;
  experience?: number;
  licenseNumber?: string;
  qualification?: string;
  consultationFee?: number;
  address?: string;
  bio?: string;
  medicalHistory?: string;
  plan?: "Free" | "Premium" | "Professional";
  rating?: number;
  reviews?: number;
  patients?: number;
  verified?: boolean;
  status?: "Active" | "Inactive";
};

export type ConsultationType = "In-Person" | "Video Consultation";
export type AppointmentStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled" | "Rescheduled";

type EmbeddedUser = Partial<User> & { _id: string };

// The list routes embed whichever side of the visit the caller is not.
export type Appointment = {
  _id: string;
  patient: EmbeddedUser | string;
  doctor: EmbeddedUser | string;
  appointmentDate: string;
  appointmentTime: string;
  consultationType: ConsultationType;
  symptoms: string;
  status: AppointmentStatus;
  consultationFee: number;
  createdAt: string;
  updatedAt: string;
};

export type PrescribedMedicine = {
  _id: string;
  medicineName?: string;
  dosage?: string;
  frequency?: string;
  duration?: string;
  instructions?: string;
};

export type Prescription = {
  _id: string;
  patient: EmbeddedUser | string;
  doctor: EmbeddedUser | string;
  diagnosis: string;
  notes: string;
  medicines: PrescribedMedicine[];
  status: "Active" | "Completed" | "Expired";
  createdAt: string;
};

export type LabPackage = {
  id: string;
  name: string;
  icon: string;
  about: string;
  tests: number;
  price: number; // rupees
  reportIn: string;
  includes: string[];
};

export type Medicine = {
  id: string;
  name: string;
  generic: string;
  brand: string;
  category: string;
  price: number; // rupees
  rx: boolean;
};

export type MedicalStore = {
  id: string;
  name: string;
  kind: "Pharmacy" | "Chemist" | "Medical store";
  address: string;
  city: string;
  phone: string | null;
  hours: string;
  open24h: boolean;
  delivers: boolean;
};

export type BookingPayload = {
  doctorId: string;
  appointmentDate: string; // YYYY-MM-DD
  appointmentTime: string;
  consultationType: ConsultationType;
  symptoms: string;
};

export type ProfileUpdate = Partial<
  Pick<User, "phone" | "address" | "occupation" | "bloodGroup" | "medicalHistory" | "specialization" | "qualification"> & {
    consultationFee: number;
  }
>;

export type AuthResponse = { success: boolean; message?: string; token: string; user: User };

export type SignupPayload = {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  dob: string; // ISO date, YYYY-MM-DD
  gender: "male" | "female" | "other";
  bloodGroup: string;
  occupation: string;
  role: "patient" | "doctor";
  specialization?: string;
  experience?: number;
  licenseNumber?: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

type RequestOptions = { method?: string; body?: unknown; token?: string | null };

export async function request<T>(path: string, { method = "GET", body, token }: RequestOptions = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Can’t reach AskHealthNow right now. Check your connection and try again.", 0);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || data?.success === false) {
    throw new ApiError(data?.message || `Something went wrong (${response.status}).`, response.status);
  }
  return data as T;
}

export const authApi = {
  login: (email: string, password: string) =>
    request<AuthResponse>("/users/login", { method: "POST", body: { email, password } }),
  signup: (payload: SignupPayload) => request<AuthResponse>("/users/signup", { method: "POST", body: payload }),
  profile: (token: string) => request<{ success: boolean; user: User }>("/users/profile", { token }),
  logout: (token: string) => request<{ success: boolean }>("/users/logout", { method: "POST", token }),
};

export const careApi = {
  doctors: (token: string) => request<{ doctors: User[] }>("/users/doctors", { token }).then((r) => r.doctors),
  doctor: (token: string, id: string) => request<{ user: User }>(`/users/${id}`, { token }).then((r) => r.user),
  updateProfile: (token: string, body: ProfileUpdate) =>
    request<{ user: User }>("/users/profile/update", { method: "PUT", token, body }).then((r) => r.user),
  book: (token: string, body: BookingPayload) =>
    request<{ appointment: Appointment }>("/appointments/create", { method: "POST", token, body }),
  appointments: (token: string, role: Role) =>
    request<{ appointments: Appointment[] }>(role === "doctor" ? "/appointments/doctor" : "/appointments/patient", {
      token,
    }).then((r) => r.appointments),
  setAppointment: (token: string, id: string, action: "approve" | "cancel" | "complete") =>
    request(`/appointments/${action}/${id}`, { method: "PUT", token }),
  prescriptions: (token: string, role: Role) =>
    request<{ prescriptions: Prescription[] }>(role === "doctor" ? "/prescriptions/doctor" : "/prescriptions/patient", {
      token,
    }).then((r) => r.prescriptions),
};

export const catalogueApi = {
  labPackages: (token: string) =>
    request<{ labPackages: LabPackage[] }>("/catalogue/labs", { token }).then((r) => r.labPackages),
  stores: (token: string) => request<{ stores: MedicalStore[] }>("/catalogue/stores", { token }).then((r) => r.stores),
  medicines: (token: string) =>
    request<{ medicines: Medicine[] }>("/catalogue/medicines", { token }).then((r) => r.medicines),
};

export const aiApi = {
  chat: (message: string) =>
    request<{ response: string }>("/ai/chat", { method: "POST", body: { message } }).then((r) => r.response),
};
