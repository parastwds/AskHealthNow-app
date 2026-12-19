// Demo data for the tabs. Nothing here touches the backend: bookings and edits
// live in memory and reset when the app restarts.
import type { Appointment, AppointmentStatus, BookingPayload, Prescription, ProfileUpdate, Role, User } from "@/lib/api";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const pause = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms));
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
const dayFromNow = (n: number) => `${new Date(Date.now() + n * DAY).toISOString().slice(0, 10)}T00:00:00.000Z`;

type DoctorSeed = Pick<User, "fullName" | "specialization" | "qualification" | "experience" | "consultationFee" | "address" | "bio" | "verified">;

const SEEDS: DoctorSeed[] = [
  { fullName: "Dr. Sarah Johnson", specialization: "Cardiology", qualification: "MD", experience: 12, consultationFee: 40, address: "City Hospital", verified: true, bio: "Heart rhythm, blood pressure and chest pain." },
  { fullName: "Dr. Arjun Mehta", specialization: "General physician", qualification: "MBBS, MD", experience: 9, consultationFee: 20, address: "Green Park Clinic", verified: true, bio: "Fever, headaches, infections and routine checkups." },
  { fullName: "Dr. Priya Nair", specialization: "Dermatology", qualification: "MBBS, DDVL", experience: 7, consultationFee: 30, address: "SkinCare Centre", verified: true, bio: "Acne, rashes, hair loss and skin allergies." },
  { fullName: "Dr. Daniel Lee", specialization: "Pediatrics", qualification: "MD", experience: 15, consultationFee: 35, address: "Sunrise Children’s Clinic", verified: true, bio: "Newborn care, vaccinations and childhood illness." },
  { fullName: "Dr. Kavita Rao", specialization: "Neurology", qualification: "MD, DM", experience: 18, consultationFee: 55, address: "Metro Neuro Institute", verified: true, bio: "Migraine, dizziness, seizures and nerve pain." },
  { fullName: "Dr. Imran Khan", specialization: "Orthopedics", qualification: "MS Ortho", experience: 11, consultationFee: 40, address: "Joint and Spine Clinic", verified: false, bio: "Back pain, sports injuries and joint care." },
];

const DOCTORS: User[] = SEEDS.map((d, i) => ({
  ...d,
  _id: `demo-doctor-${i + 1}`,
  email: "",
  role: "doctor",
  status: "Active",
}));

const PATIENTS = [
  { _id: "demo-patient-1", fullName: "Rahul Sharma", phone: "+91 98765 43210" },
  { _id: "demo-patient-2", fullName: "Ananya Gupta", phone: "+91 98111 22334" },
];

function visit(id: string, over: Partial<Appointment>): Appointment {
  return {
    _id: id,
    patient: PATIENTS[0],
    doctor: DOCTORS[0],
    appointmentDate: dayFromNow(1),
    appointmentTime: "10:00 AM",
    consultationType: "Video Consultation",
    symptoms: "",
    status: "Pending",
    consultationFee: 0,
    createdAt: ago(3 * HOUR),
    updatedAt: ago(2 * HOUR),
    ...over,
  };
}

const prescription: Prescription = {
  _id: "demo-rx-1",
  patient: PATIENTS[0],
  doctor: DOCTORS[1],
  diagnosis: "Seasonal fever",
  notes: "Drink plenty of fluids and rest for two days.",
  medicines: [
    { _id: "1", medicineName: "Paracetamol", dosage: "500 mg", frequency: "Twice a day", duration: "3 days", instructions: "After food" },
    { _id: "2", medicineName: "Cetirizine", dosage: "10 mg", frequency: "Once at night", duration: "5 days" },
  ],
  status: "Active",
  createdAt: ago(26 * HOUR),
};

// One set of visits per signed-in session.
const visitsBySession = new Map<string, Appointment[]>();

function visitsFor(token: string, role: Role): Appointment[] {
  const existing = visitsBySession.get(token);
  if (existing) return existing;
  const seeded =
    role === "doctor"
      ? [
          visit("demo-visit-1", { symptoms: "Headache and dizziness since morning" }),
          visit("demo-visit-2", { patient: PATIENTS[1], status: "Confirmed", appointmentDate: dayFromNow(2), appointmentTime: "3:00 PM", consultationType: "In-Person" }),
        ]
      : [
          visit("demo-visit-1", { status: "Confirmed", symptoms: "Follow-up on blood pressure" }),
          visit("demo-visit-2", { doctor: DOCTORS[1], status: "Completed", appointmentDate: dayFromNow(-2), appointmentTime: "11:00 AM", consultationType: "In-Person", symptoms: "Fever and cold" }),
        ];
  visitsBySession.set(token, seeded);
  return seeded;
}

const STATUS_FOR = { approve: "Confirmed", cancel: "Cancelled", complete: "Completed" } satisfies Record<string, AppointmentStatus>;

export const demoCare = {
  async doctors(_token: string): Promise<User[]> {
    await pause();
    return DOCTORS;
  },
  async doctor(_token: string, id: string): Promise<User> {
    await pause(250);
    return DOCTORS.find((d) => d._id === id) ?? DOCTORS[0];
  },
  async updateProfile(_token: string, body: ProfileUpdate): Promise<Partial<User>> {
    await pause();
    return body;
  },
  async book(token: string, body: BookingPayload): Promise<unknown> {
    await pause(700);
    const now = new Date().toISOString();
    const booked = visit(`demo-visit-${now}`, {
      ...body,
      doctor: DOCTORS.find((d) => d._id === body.doctorId) ?? DOCTORS[0],
      appointmentDate: `${body.appointmentDate}T00:00:00.000Z`,
      createdAt: now,
      updatedAt: now,
    });
    visitsBySession.set(token, [booked, ...visitsFor(token, "patient")]);
    return booked;
  },
  async appointments(token: string, role: Role): Promise<Appointment[]> {
    await pause(250);
    return visitsFor(token, role);
  },
  async setAppointment(token: string, id: string, action: "approve" | "cancel" | "complete"): Promise<unknown> {
    await pause();
    const updated = visitsFor(token, "doctor").map((a) =>
      a._id === id ? { ...a, status: STATUS_FOR[action], updatedAt: new Date().toISOString() } : a
    );
    visitsBySession.set(token, updated);
    return undefined;
  },
  async prescriptions(_token: string, _role: Role): Promise<Prescription[]> {
    await pause(250);
    return [prescription];
  },
};

const REPLIES: [RegExp, string][] = [
  [
    /chest pain|can.?t breathe|trouble breathing|unconscious|stroke|suicid/i,
    "**This could be an emergency.** Please call 108 or 112 now, or ask someone near you to call. Don’t wait for a reply here.",
  ],
  [/^yes/i, "Thank you. When did this start, and has it been getting better, worse or staying the same?"],
  [/^(no|not now)/i, "That’s fine. I’m here whenever you want to talk. If you start to feel worse, please see a doctor."],
  [
    /possible reasons|what could/i,
    "Some common reasons are:\n- **Dehydration**, especially in hot weather\n- **Low blood pressure**, if it’s worse when you stand up\n- **Stress or too little sleep**\n- **Skipping meals**\n\nA doctor can find the actual cause. Would you like help choosing one?",
  ],
  [
    /which doctor|what doctor|specialist/i,
    "A **general physician** is a good first step. They can examine you and refer you to a specialist if needed. You’ll find them in the Doctors tab.",
  ],
  [
    /report|blood test/i,
    "I can explain common blood test terms. Type the test name and its value, for example **Haemoglobin 11.2**, along with the normal range printed on your report.",
  ],
  [
    /headache|dizz|migraine/i,
    "I’m sorry to hear that. Headache and dizziness can happen for many reasons, like dehydration, low blood pressure, stress or lack of sleep.\n\n**May I ask you a few questions to understand better?**",
  ],
  [
    /fever|cold|cough|flu/i,
    "I’m sorry you’re feeling unwell. Rest, drink plenty of fluids and check your temperature every few hours.\n\nSee a doctor if it goes above **39°C (102°F)** or lasts more than three days. **Do you have any other symptoms?**",
  ],
];

export const demoAi = {
  async chat(message: string): Promise<string> {
    await pause(1300);
    // Chats are sent with earlier turns attached; answer only the newest message.
    const latest = (message.split("User's new message: ").at(-1) ?? message).trim();
    return (
      REPLIES.find(([pattern]) => pattern.test(latest))?.[1] ??
      "Thanks for telling me. To understand better, could you share **how long** this has been going on and **how strong** it feels from 1 to 10?"
    );
  },
};
